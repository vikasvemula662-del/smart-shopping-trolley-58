"""
database.py - Database connection setup using SQLAlchemy.

SQLAlchemy is an ORM (Object Relational Mapper).
It lets you work with the database using Python objects
instead of writing raw SQL queries.
"""

import logging
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, Session
from app.core.config import settings

logger = logging.getLogger(__name__)

# ── Create Engine ────────────────────────────────────────────────────
# The "engine" is the connection to MySQL.
# pool_pre_ping=True checks if the connection is alive before using it.
# This prevents "MySQL has gone away" errors on long-running servers.
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,
    pool_recycle=3600,   # Recycle connections every hour
    echo=False,          # Set to True to see all SQL queries in console (useful for debugging)
)

# ── Session Factory ───────────────────────────────────────────────────
# A "session" is one conversation with the database.
# autocommit=False means we must explicitly call db.commit() to save changes.
# autoflush=False gives us more control.
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)


def get_db():
    """
    FastAPI dependency that provides a database session.

    Usage in a route:
        def my_route(db: Session = Depends(get_db)):
            users = db.query(User).all()

    The session is automatically closed after the request finishes,
    even if an error occurred (the `finally` block ensures this).
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def test_database_connection():
    """
    Tests if the database connection works.
    Called when the server starts up.
    """
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        logger.info("✅ Database connection successful!")
        return True
    except Exception as e:
        logger.error(f"❌ Database connection failed: {e}")
        logger.error("Make sure MySQL is running and DATABASE_URL in .env is correct.")
        return False
