from pydantic import BaseModel
from typing import Optional, List
from app.models.navigation_node import NodeType


class NodeCreate(BaseModel):
    node_name: str
    x_coordinate: float
    y_coordinate: float
    node_type: NodeType = NodeType.JUNCTION


class NodeOut(BaseModel):
    id: int
    node_name: str
    x_coordinate: float
    y_coordinate: float
    node_type: NodeType

    class Config:
        from_attributes = True


class EdgeCreate(BaseModel):
    from_node_id: int
    to_node_id: int
    distance: float
    is_available: bool = True


class RouteRequest(BaseModel):
    start_node_id: int
    destination_node_id: int


class RouteResponse(BaseModel):
    success: bool
    path: List[int]
    distance: float
    directions: Optional[List[str]] = None


class NavigationInstruction(BaseModel):
    current_node: int
    next_node: Optional[int]
    direction: str
    distance_remaining: float
    destination: str
    status: str
