"""
base.py - SQLAlchemy declarative base.

All models (database tables) inherit from Base.
This file should be imported in alembic/env.py so that
Alembic can discover all your models for migrations.
"""

from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """
    Base class for all database models.
    Every model (table) inherits from this class.
    """
    pass
