"""
run.py - Start the FastAPI backend server.

Run this file from the project root:
    python run.py

Or use uvicorn directly:
    uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
"""

import uvicorn
from app.core.config import settings

if __name__ == "__main__":
    print("=" * 60)
    print("  Smart Trolley Backend - Starting Server")
    print(f"  Host   : {settings.SERVER_HOST}")
    print(f"  Port   : {settings.SERVER_PORT}")
    print(f"  Docs   : http://localhost:{settings.SERVER_PORT}/docs")
    print(f"  ReDoc  : http://localhost:{settings.SERVER_PORT}/redoc")
    print(f"  Health : http://localhost:{settings.SERVER_PORT}/health")
    print("=" * 60)

    uvicorn.run(
        "app.main:app",
        host=settings.SERVER_HOST,
        port=settings.SERVER_PORT,
        reload=True,          # Auto-reload when you change code (development only)
        log_level="info",
    )
