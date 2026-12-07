import heapq
import math
import logging
from typing import List, Optional, Tuple, Dict
from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.models.navigation_node import NavigationNode
from app.models.navigation_edge import NavigationEdge
from app.models.product import Product

logger = logging.getLogger(__name__)


def heuristic(node_a: NavigationNode, node_b: NavigationNode) -> float:
    # Euclidean distance as heuristic for A*
    return math.sqrt((node_a.x_coordinate - node_b.x_coordinate) ** 2 +
                     (node_a.y_coordinate - node_b.y_coordinate) ** 2)


def astar_pathfind(db: Session, start_id: int, end_id: int) -> Tuple[List[int], float]:
    nodes = {n.id: n for n in db.query(NavigationNode).all()}
    edges = db.query(NavigationEdge).filter(NavigationEdge.is_available == True).all()

    if start_id not in nodes:
        raise HTTPException(status_code=404, detail=f'Start node {start_id} not found')
    if end_id not in nodes:
        raise HTTPException(status_code=404, detail=f'Destination node {end_id} not found')

    # Build adjacency graph
    graph: Dict[int, List[Tuple[float, int]]] = {n: [] for n in nodes}
    for edge in edges:
        graph[edge.from_node_id].append((edge.distance, edge.to_node_id))
        graph[edge.to_node_id].append((edge.distance, edge.from_node_id))  # Bidirectional

    # A* algorithm
    open_set = [(0.0, start_id)]
    came_from: Dict[int, Optional[int]] = {start_id: None}
    g_score: Dict[int, float] = {start_id: 0.0}

    while open_set:
        _, current = heapq.heappop(open_set)

        if current == end_id:
            # Reconstruct path
            path = []
            while current is not None:
                path.append(current)
                current = came_from[current]
            path.reverse()
            return path, g_score[end_id]

        for dist, neighbor in graph.get(current, []):
            tentative_g = g_score.get(current, float('inf')) + dist
            if tentative_g < g_score.get(neighbor, float('inf')):
                came_from[neighbor] = current
                g_score[neighbor] = tentative_g
                f_score = tentative_g + heuristic(nodes[neighbor], nodes[end_id])
                heapq.heappush(open_set, (f_score, neighbor))

    raise HTTPException(status_code=404, detail='No path found between the given nodes')


def get_direction(node_a: NavigationNode, node_b: NavigationNode, node_c: Optional[NavigationNode]) -> str:
    if node_c is None:
        return 'ARRIVED'
    # Calculate angle between A->B and B->C
    dx1 = node_b.x_coordinate - node_a.x_coordinate
    dy1 = node_b.y_coordinate - node_a.y_coordinate
    dx2 = node_c.x_coordinate - node_b.x_coordinate
    dy2 = node_c.y_coordinate - node_b.y_coordinate
    cross = dx1 * dy2 - dy1 * dx2
    if abs(cross) < 0.5:
        return 'STRAIGHT'
    return 'RIGHT' if cross < 0 else 'LEFT'


def get_route_to_product(db: Session, product_id: int, start_node_id: int):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail='Product not found')
    if not product.location_id:
        raise HTTPException(status_code=400, detail='Product has no location assigned')

    # Find navigation node near the product location
    # For now: find the closest PRODUCT type node
    product_nodes = db.query(NavigationNode).filter(NavigationNode.node_type == 'PRODUCT').all()
    if not product_nodes:
        raise HTTPException(status_code=404, detail='No product navigation nodes found')

    # Use the first one for now (in a real system, match by location)
    dest_node = product_nodes[0]
    path, distance = astar_pathfind(db, start_node_id, dest_node.id)
    return path, distance, product, dest_node
