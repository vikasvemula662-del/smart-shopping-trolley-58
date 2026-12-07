from app.models.trolley import Trolley


def _create_trolley(db):
    t = Trolley(trolley_number='TEST-TROLL-001', raspberry_pi_id='PI-TEST')
    db.add(t)
    db.commit()
    db.refresh(t)
    return t


def test_heartbeat(client, db):
    _create_trolley(db)
    resp = client.post('/api/iot/heartbeat', json={
        'raspberry_pi_id': 'PI-TEST', 'trolley_id': 'TEST-TROLL-001', 'battery_level': 85.0
    })
    assert resp.status_code == 200
    assert resp.json()['success'] == True


def test_yolo_unknown_class(client, db):
    _create_trolley(db)
    resp = client.post('/api/iot/product-detection', json={
        'trolley_id': 'TEST-TROLL-001', 'yolo_class_name': 'Unknown-Product-XYZ', 'confidence': 0.95
    })
    assert resp.status_code == 200
    assert resp.json()['success'] == False


def test_yolo_low_confidence(client, db):
    _create_trolley(db)
    resp = client.post('/api/iot/product-detection', json={
        'trolley_id': 'TEST-TROLL-001', 'yolo_class_name': 'Bingo-25', 'confidence': 0.30
    })
    assert resp.status_code == 200
    assert resp.json()['success'] == False
