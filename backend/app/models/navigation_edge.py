from sqlalchemy import Column, Integer, Float, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.database.base import Base


class NavigationEdge(Base):
    __tablename__ = 'navigation_edges'

    id = Column(Integer, primary_key=True, index=True)
    from_node_id = Column(Integer, ForeignKey('navigation_nodes.id'), nullable=False)
    to_node_id = Column(Integer, ForeignKey('navigation_nodes.id'), nullable=False)
    distance = Column(Float, nullable=False)       # Distance in metres
    is_available = Column(Boolean, default=True)   # Can be blocked (e.g., spillage, maintenance)

    from_node = relationship('NavigationNode', foreign_keys=[from_node_id], back_populates='edges_from')
    to_node = relationship('NavigationNode', foreign_keys=[to_node_id], back_populates='edges_to')
