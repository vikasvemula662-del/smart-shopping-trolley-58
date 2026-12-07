# seed.py - Insert sample data into the database for development.
# Run: python seed.py

import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database.database import SessionLocal, engine
from app.database.base import Base
from app.core.security import hash_password
import app.models
from app.models.user import User, UserRole
from app.models.category import Category
from app.models.product import Product
from app.models.location import Location
from app.models.trolley import Trolley
from app.models.navigation_node import NavigationNode, NodeType
from app.models.navigation_edge import NavigationEdge


def seed():
    db = SessionLocal()
    try:
        print('Seeding database...')

        # ── Users ──────────────────────────────────────────────────────
        if not db.query(User).filter(User.email == 'admin@smartcart.com').first():
            admin = User(
                name='Admin User',
                email='admin@smartcart.com',
                password_hash=hash_password('admin123'),
                phone='9999999999',
                role=UserRole.ADMIN
            )
            db.add(admin)
            print('  Created admin: admin@smartcart.com / admin123')

        if not db.query(User).filter(User.email == 'customer@smartcart.com').first():
            customer = User(
                name='Test Customer',
                email='customer@smartcart.com',
                password_hash=hash_password('customer123'),
                phone='8888888888',
                role=UserRole.CUSTOMER
            )
            db.add(customer)
            print('  Created customer: customer@smartcart.com / customer123')

        db.commit()

        # ── Categories ─────────────────────────────────────────────────
        cats = {}
        for name in ['Dairy', 'Snacks', 'Staples', 'Personal Care', 'Beverages']:
            cat = db.query(Category).filter(Category.name == name).first()
            if not cat:
                cat = Category(name=name)
                db.add(cat)
                db.commit()
                db.refresh(cat)
            cats[name] = cat
        print(f'  Categories: {list(cats.keys())}')

        # ── Locations ──────────────────────────────────────────────────
        locs = {}
        loc_data = [
            ('Aisle 1 Shelf 1', 'A1', 'S1', 2.0, 3.0),
            ('Aisle 2 Shelf 1', 'A2', 'S1', 5.0, 3.0),
            ('Aisle 3 Shelf 2', 'A3', 'S2', 8.0, 3.0),
            ('Aisle 1 Shelf 2', 'A1', 'S2', 2.0, 6.0),
            ('Aisle 2 Shelf 2', 'A2', 'S2', 5.0, 6.0),
        ]
        for lname, aisle, shelf, x, y in loc_data:
            loc = db.query(Location).filter(Location.location_name == lname).first()
            if not loc:
                loc = Location(location_name=lname, aisle=aisle, shelf=shelf,
                               x_coordinate=x, y_coordinate=y)
                db.add(loc)
                db.commit()
                db.refresh(loc)
            locs[lname] = loc
        print(f'  Locations: {len(locs)} created')

        # ── Products ───────────────────────────────────────────────────
        products_data = [
            {
                'name': 'Amul Full Cream Milk 500ml',
                'product_class_name': 'Amul-Milk-500ml',
                'price': 28.0,
                'expected_weight': 0.520,
                'stock_quantity': 100,
                'category': 'Dairy',
                'location': 'Aisle 1 Shelf 1'
            },
            {
                'name': 'Bingo Chips 25g',
                'product_class_name': 'Bingo-25',
                'price': 20.0,
                'expected_weight': 0.025,
                'stock_quantity': 200,
                'category': 'Snacks',
                'location': 'Aisle 2 Shelf 1'
            },
            {
                'name': 'Aashirvaad Atta 1kg',
                'product_class_name': 'Aashirvaad-Atta-1kg',
                'price': 60.0,
                'expected_weight': 1.020,
                'stock_quantity': 80,
                'category': 'Staples',
                'location': 'Aisle 3 Shelf 2'
            },
            {
                'name': 'Dettol Soap 125g',
                'product_class_name': 'Dettol-Soap-125g',
                'price': 45.0,
                'expected_weight': 0.130,
                'stock_quantity': 150,
                'category': 'Personal Care',
                'location': 'Aisle 1 Shelf 2'
            },
            {
                'name': 'Parle-G Biscuits 200g',
                'product_class_name': 'Parle-G-200g',
                'price': 25.0,
                'expected_weight': 0.200,
                'stock_quantity': 300,
                'category': 'Snacks',
                'location': 'Aisle 2 Shelf 2'
            },
        ]
        for pd in products_data:
            if not db.query(Product).filter(Product.product_class_name == pd['product_class_name']).first():
                p = Product(
                    name=pd['name'],
                    product_class_name=pd['product_class_name'],
                    price=pd['price'],
                    expected_weight=pd['expected_weight'],
                    stock_quantity=pd['stock_quantity'],
                    category_id=cats.get(pd['category'], cats.get('Snacks')).id,
                    location_id=locs.get(pd['location']).id if pd['location'] in locs else None
                )
                db.add(p)
        db.commit()
        print(f'  Products: {len(products_data)} added')

        # ── Trolleys ───────────────────────────────────────────────────
        for tnum, pi_id in [('TROLLEY-001','PI-001'), ('TROLLEY-002','PI-002'), ('TROLLEY-003','PI-003')]:
            if not db.query(Trolley).filter(Trolley.trolley_number == tnum).first():
                db.add(Trolley(trolley_number=tnum, raspberry_pi_id=pi_id, battery_level=100.0))
        db.commit()
        print('  Trolleys: TROLLEY-001, TROLLEY-002, TROLLEY-003')

        # ── Navigation Graph ───────────────────────────────────────────
        node_data = [
            ('Entrance', 0.0, 0.0, NodeType.ENTRANCE),
            ('Junction A', 0.0, 3.0, NodeType.JUNCTION),
            ('Aisle 1 Node', 2.0, 3.0, NodeType.PRODUCT),
            ('Aisle 2 Node', 5.0, 3.0, NodeType.PRODUCT),
            ('Aisle 3 Node', 8.0, 3.0, NodeType.PRODUCT),
            ('Junction B', 0.0, 6.0, NodeType.JUNCTION),
            ('Checkout', 0.0, 9.0, NodeType.CHECKOUT),
            ('Exit', 0.0, 12.0, NodeType.EXIT),
        ]
        nodes = {}
        for nname, x, y, ntype in node_data:
            node = db.query(NavigationNode).filter(NavigationNode.node_name == nname).first()
            if not node:
                node = NavigationNode(node_name=nname, x_coordinate=x, y_coordinate=y, node_type=ntype)
                db.add(node)
                db.commit()
                db.refresh(node)
            nodes[nname] = node

        edge_data = [
            ('Entrance', 'Junction A', 3.0),
            ('Junction A', 'Aisle 1 Node', 2.0),
            ('Junction A', 'Aisle 2 Node', 5.0),
            ('Junction A', 'Aisle 3 Node', 8.0),
            ('Junction A', 'Junction B', 3.0),
            ('Aisle 1 Node', 'Junction B', 3.0),
            ('Junction B', 'Checkout', 3.0),
            ('Checkout', 'Exit', 3.0),
        ]
        for fn, tn, dist in edge_data:
            if fn in nodes and tn in nodes:
                existing = db.query(NavigationEdge).filter(
                    NavigationEdge.from_node_id == nodes[fn].id,
                    NavigationEdge.to_node_id == nodes[tn].id
                ).first()
                if not existing:
                    db.add(NavigationEdge(from_node_id=nodes[fn].id, to_node_id=nodes[tn].id, distance=dist))
        db.commit()
        print(f'  Navigation: {len(nodes)} nodes, {len(edge_data)} edges')

        print('')
        print('Seed complete!')
        print('  Admin login: admin@smartcart.com / admin123')
        print('  Customer login: customer@smartcart.com / customer123')

    except Exception as e:
        db.rollback()
        print(f'ERROR during seeding: {e}')
        raise
    finally:
        db.close()


if __name__ == '__main__':
    seed()
