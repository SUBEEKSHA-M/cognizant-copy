from fastapi import FastAPI, WebSocket, Depends, HTTPException, status, Header
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Optional
from db import save_session, get_session
import uuid
from graph import run_agents
from market_data import market_provider
from auth import verify_token, authenticate_user, create_access_token, Token
from logger import logger, log_request, log_error, APIError
from dotenv import load_dotenv
import os
import json
import asyncio
from datetime import timedelta
import time

load_dotenv()

# Environment configuration
ENV = os.getenv("ENV", "development")
DEBUG = os.getenv("DEBUG", "False").lower() == "true"
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")

# Create FastAPI app
app = FastAPI(
    title="AI Decision Platform",
    description="Real-time AI decision-making with live market data",
    version="2.0",
    debug=DEBUG
)

# Simple token extraction from Authorization header
def get_token_from_header(authorization: str = None) -> str:
    if not authorization:
        raise HTTPException(status_code=401, detail="Missing authorization header")
    parts = authorization.split()
    if len(parts) != 2 or parts[0].lower() != "bearer":
        raise HTTPException(status_code=401, detail="Invalid authorization header format")
    return parts[1]

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# Trusted hosts middleware
app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=ALLOWED_ORIGINS if ENV == "production" else ["*"]
)

# Request/Response timing middleware
@app.middleware("http")
async def add_process_time_header(request, call_next):
    start_time = time.time()
    try:
        response = await call_next(request)
        process_time = (time.time() - start_time) * 1000
        log_request(request.method, request.url.path, response.status_code, process_time)
        response.headers["X-Process-Time"] = str(process_time)
        return response
    except Exception as e:
        log_error(e, f"Request processing for {request.method} {request.url.path}")
        return JSONResponse(
            status_code=500,
            content={"detail": "Internal server error", "error_code": "INTERNAL_ERROR"}
        )

# Error handler
@app.exception_handler(APIError)
async def api_error_handler(request, exc):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "detail": exc.message,
            "error_code": exc.error_code,
            "timestamp": datetime.utcnow().isoformat()
        }
    )

# Global exception handler
@app.exception_handler(Exception)
async def general_exception_handler(request, exc):
    log_error(exc, "General exception")
    return JSONResponse(
        status_code=500,
        content={
            "detail": "Internal server error" if ENV == "production" else str(exc),
            "error_code": "INTERNAL_ERROR"
        }
    )


from datetime import datetime

class Query(BaseModel):
    query: str
    session_id: Optional[str] = None

class LoginRequest(BaseModel):
    username: str
    password: str

# Dependency for authentication
async def get_current_user(authorization: str = None):
    """Validate JWT token from Authorization header and return username"""
    if not authorization:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authorization header",
            headers={"WWW-Authenticate": "Bearer"},
        )
    try:
        token = get_token_from_header(authorization)
        username = verify_token(token)
        if username is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication credentials",
                headers={"WWW-Authenticate": "Bearer"},
            )
        return username
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token",
            headers={"WWW-Authenticate": "Bearer"},
        )

# Health check endpoint
@app.get("/health", tags=["health"])
async def health_check():
    """Health check endpoint for monitoring"""
    return {
        "status": "ok",
        "version": "2.0",
        "environment": ENV,
        "timestamp": datetime.utcnow().isoformat()
    }

# Root endpoint
@app.get("/", tags=["root"])
async def read_root():
    return {
        "message": "AI Decision Platform v2.0",
        "docs": "/docs",
        "auth": "/api/auth/login"
    }

# Authentication endpoints
@app.post("/api/auth/login", response_model=Token, tags=["auth"])
async def login(login_data: LoginRequest):
    """Login with username and password, returns JWT token"""
    user = authenticate_user(login_data.username, login_data.password)
    if not user:
        logger.warning(f"Failed login attempt for user: {login_data.username}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password"
        )
    
    access_token_expires = timedelta(minutes=int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", 30)))
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    
    logger.info(f"User logged in: {login_data.username}")
    return {"access_token": access_token, "token_type": "bearer"}

# Chat endpoint - requires authentication
@app.post("/api/chat", tags=["chat"])
async def chat_endpoint(
    query_data: Query,
    authorization: str = Header(None)
):
    """Chat endpoint with real-time market data (requires authentication)"""
    try:
        current_user = await get_current_user(authorization)
        
        if not query_data.query or not query_data.query.strip():
            raise APIError("Query cannot be empty", 400, "EMPTY_QUERY")
        
        if not query_data.session_id:
            session_id = str(uuid.uuid4())
        else:
            session_id = query_data.session_id
        
        messages, market_data = await run_agents(query_data.query)
        response = {
            "messages": messages,
            "session_id": session_id,
            "market_data": market_data,
            "user": current_user,
            "timestamp": datetime.utcnow().isoformat()
        }
        
        save_session(session_id, {
            "query": query_data.query,
            "messages": messages,
            "market_data": market_data,
            "user": current_user
        })
        
        logger.info(f"Chat query processed for user {current_user}: {query_data.query[:50]}")
        return response
    except APIError:
        raise
    except Exception as e:
        log_error(e, "chat_endpoint")
        raise APIError("Failed to process query", 500, "CHAT_ERROR")

@app.websocket("/ws/chat")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket endpoint for real-time streaming (requires token in query params)"""
    token = websocket.query_params.get("token")
    if not token:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return
    
    username = verify_token(token)
    if not username:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return
    
    await websocket.accept()
    logger.info(f"WebSocket connection established for user: {username}")
    
    try:
        while True:
            # Receive query from client
            data = await websocket.receive_text()
            query_data = json.loads(data)
            query = query_data.get("query", "")
            session_id = query_data.get("session_id") or str(uuid.uuid4())
            
            if not query or not query.strip():
                await websocket.send_json({"type": "error", "content": "Query cannot be empty"})
                continue
            
            # Send session_id to client
            await websocket.send_json({
                "type": "session_id",
                "session_id": session_id
            })
            
            try:
                # Stream results from agents in real-time
                accumulated_messages = []
                last_market_data = {}
                
                async for message in run_agents(query):
                    try:
                        if message["type"] == "message":
                            accumulated_messages.append(message["content"])
                        elif message["type"] == "market_data":
                            last_market_data = message["data"]
                            
                        await websocket.send_json(message)
                        # Small delay for visual streaming effect
                        await asyncio.sleep(0.1)
                    except:
                        break # Connection closed
                
                # Save session with captured data
                save_session(session_id, {
                    "query": query,
                    "messages": accumulated_messages,
                    "market_data": last_market_data,
                    "user": username
                })
                logger.info(f"WebSocket query processed for user {username}: {query[:50]}")
                
            except Exception as inner_e:
                error_msg = str(inner_e)
                if "getaddrinfo" in error_msg or "Connection error" in error_msg or "11001" in error_msg:
                    friendly_msg = "Network Error: Unable to reach AI services. Please check your internet connection."
                elif "429" in error_msg or "quota" in error_msg.lower():
                    friendly_msg = "API Quota Exceeded: Your OpenAI API key has run out of credits."
                else:
                    friendly_msg = f"An error occurred while analyzing: {error_msg[:100]}"
                
                await websocket.send_json({
                    "type": "message",
                    "content": f"### ❌ Error\n\n{friendly_msg}"
                })
                logger.error(f"Agent execution failed: {inner_e}")
            
    except Exception as e:
        log_error(e, "websocket_endpoint")
    finally:
        try:
            await websocket.close()
        except:
            pass
        logger.info(f"WebSocket connection closed")

@app.get("/api/market-data", tags=["market"])
async def get_market_data(authorization: str = Header(None)):
    """Get current market data (requires authentication)"""
    try:
        current_user = await get_current_user(authorization)
        market_data = await market_provider.get_all_market_data()
        logger.info(f"Market data requested by user {current_user}")
        return market_data
    except Exception as e:
        log_error(e, "get_market_data")
        raise APIError("Failed to fetch market data", 500, "MARKET_ERROR")

@app.websocket("/ws/market-updates")
async def market_updates_websocket(websocket: WebSocket):
    """Continuous market data updates every second (requires token in query params)"""
    token = websocket.query_params.get("token")
    if not token:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return
    
    username = verify_token(token)
    if not username:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return
    
    await websocket.accept()
    logger.info(f"Market updates WebSocket connected for user: {username}")
    
    try:
        while True:
            market_data = await market_provider.get_all_market_data()
            await websocket.send_json(market_data)
            await asyncio.sleep(1)  # Update every 1 second
    except Exception as e:
        log_error(e, "market_updates_websocket")
    finally:
        await websocket.close()
        logger.info(f"Market updates WebSocket closed for user: {username}")

@app.get("/api/session/{session_id}", tags=["sessions"])
async def get_session_data(
    session_id: str,
    authorization: str = Header(None)
):
    """Get historical session data (requires authentication)"""
    try:
        current_user = await get_current_user(authorization)
        session = get_session(session_id)
        if not session:
            logger.warning(f"Session not found: {session_id} (user: {current_user})")
            raise APIError("Session not found", 404, "SESSION_NOT_FOUND")
        
        logger.info(f"Session retrieved by user {current_user}: {session_id}")
        return session
    except APIError:
        raise
    except Exception as e:
        log_error(e, "get_session_data")
        raise APIError("Failed to retrieve session", 500, "SESSION_ERROR")

if __name__ == "__main__":
    import uvicorn
    logger.info(f"Starting AI Decision Platform v2.0 in {ENV} mode")
    uvicorn.run(
        app,
        host=os.getenv("HOST", "0.0.0.0"),
        port=int(os.getenv("PORT", 8000)),
        log_config=None  # Use our logger
    )

