from fastapi import FastAPI
from fastapi.responses import HTMLResponse

@app.get("/")
async def read_root():
    html_content = """
<!DOCTYPE html>
<html>
<head>
    <title>AI Decision Platform</title>
    <style>
        body { font-family: Arial; max-width: 800px; margin: 50px auto; }
        h1 { color: #667eea; }
        ul { text-align: left; }
    </style>
</head>
<body>
    <h1>🤖 AI Multi-Agent Decision Platform Backend</h1>
    <ul>
        <li><a href="/api/docs">Swagger API Docs</a></li>
        <li><strong>Frontend:</strong> <a href="http://localhost:3000">localhost:3000</a></li>
        <li>POST <code>/api/chat</code> {"query": "increase sales"}</li>
        <li>Agents: Data, Market, Strategy, Risk</li>
    </ul>
    <p>Backend: port 8000 | Mock LLM (no quota issue)</p>
</body>
</html>
    """
    return HTMLResponse(content=html_content)

