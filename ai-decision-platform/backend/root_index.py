from fastapi.responses import HTMLResponse

@app.get("/", tags=["root"])
async def root():
    return HTMLResponse("""
<h1>AI Decision Platform Backend</h1>
<p>/api/chat POST: {"query": "sales?"}</p>
<p>/docs for Swagger</p>
<p>Frontend: localhost:3000</p>
    """)
