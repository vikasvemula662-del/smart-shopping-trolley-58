import enum
from sqlalchemy import Column, Integer, String, Float, Enum
from sqlalchemy.orm import relationship
from app.database.base import Base


class NodeType(str, enum.Enum):
    ENTRANCE = 'ENTRANCE'
    AISLE = 'AISLE'
    PRODUCT = 'PRODUCT'
    CHECKOUT = 'CHECKOUT'
    EXIT = 'EXIT'
    JUNCTION = 'JUNCTION'


class NavigationNode(Base):
    __tablename__ = 'navigation_nodes'

    id = Column(Integer, primary_key=True, index=True)
    node_name = Column(String(100), nullable=False)
    x_coordinate = Column(Float, nullable=False)  # Position on supermarket map
    y_coordinate = Column(Float, nullable=False)
    node_type = Column(Enum(NodeType), default=NodeType.JUNCTION, nullable=False)

    # Edges going out from this node
    edges_from = relationship('NavigationEdge', foreign_keys='NavigationEdge.from_node_id', back_populates='from_node')
    edges_to = relationship('NavigationEdge', foreign_keys='NavigationEdge.to_node_id', back_populates='to_node')
