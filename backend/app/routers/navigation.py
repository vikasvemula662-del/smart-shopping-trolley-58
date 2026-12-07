from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database.database import get_db
from app.models.navigation_node import NavigationNode
from app.models.navigation_edge import NavigationEdge
from app.core.dependencies import get_current_admin
from app.schemas.navigation import NodeCreate, NodeOut, EdgeCreate, RouteRequest, RouteResponse
from app.services import navigation_service

router = APIRouter(prefix='/api/navigation', tags=['Navigation'])


@router.get('/nodes', response_model=List[NodeOut])
def list_nodes(db: Session = Depends(get_db)):
    return db.query(NavigationNode).all()


@router.post('/nodes', response_model=NodeOut, status_code=201)
def create_node(data: NodeCreate, db: Session = Depends(get_db),
                admin=Depends(get_current_admin)):
    node = NavigationNode(**data.model_dump())
    db.add(node)
    db.commit()
    db.refresh(node)
    return node


@router.post('/edges', status_code=201)
def create_edge(data: EdgeCreate, db: Session = Depends(get_db),
                admin=Depends(get_current_admin)):
    edge = NavigationEdge(**data.model_dump())
    db.add(edge)
    db.commit()
    db.refresh(edge)
    return {'id': edge.id, 'from_node_id': edge.from_node_id, 'to_node_id': edge.to_node_id,
            'distance': edge.distance}


@router.post('/route')
def calculate_route(data: RouteRequest, db: Session = Depends(get_db)):
    path, distance = navigation_service.astar_pathfind(db, data.start_node_id, data.destination_node_id)
    nodes = {n.id: n for n in db.query(NavigationNode).all()}

    # Generate turn-by-turn directions
    directions = []
    for i in range(len(path)):
        prev = nodes[path[i-1]] if i > 0 else None
        curr = nodes[path[i]]
        nxt = nodes[path[i+1]] if i < len(path)-1 else None
        if i == 0:
            directions.append('START')
        elif i == len(path)-1:
            directions.append('ARRIVED')
        else:
            directions.append(navigation_service.get_direction(prev, curr, nxt))

    return {'success': True, 'path': path, 'distance': round(distance, 2), 'directions': directions}


@router.get('/product/{product_id}')
def navigate_to_product(product_id: int, start_node_id: int, db: Session = Depends(get_db)):
    path, distance, product, dest_node = navigation_service.get_route_to_product(db, product_id, start_node_id)
    return {
        'success': True,
        'product': {'id': product.id, 'name': product.name},
        'destination_node': dest_node.id,
        'path': path,
        'distance': round(distance, 2)
    }
