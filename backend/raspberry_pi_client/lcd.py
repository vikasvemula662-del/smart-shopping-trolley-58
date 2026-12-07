# lcd.py - 7-inch LCD display interface for Raspberry Pi
# Currently uses print() as placeholder. Replace with actual display library.
import logging
logger = logging.getLogger(__name__)

def _display(lines):
    print('-' * 32)
    for line in lines:
        print(line)
    print('-' * 32)

def show_product(product_name, price, expected_weight):
    _display(['PRODUCT DETECTED', '', product_name, f'Price: Rs.{price}', f'Expected: {expected_weight}kg'])

def show_cart(items, total):
    rows = ['CART']
    for item in items:
        name = item.get('name', '?')
        qty = item.get('qty', 1)
        sub = item.get('subtotal', 0)
        rows.append(f'  {name} x{qty} = Rs.{sub}')
    rows += ['', f'TOTAL: Rs.{total}']
    _display(rows)

def show_navigation(direction, distance, destination):
    _display(['NAVIGATION', '', f'Destination: {destination}', f'Direction: {direction}', f'Distance: {distance}m'])

def show_arrived(product_name, aisle, shelf):
    _display(['ARRIVED', '', product_name, f'Aisle: {aisle}', f'Shelf: {shelf}'])

def show_payment(order_number, amount, qr_ref):
    _display(['PAYMENT', '', f'Order: {order_number}', f'Amount: Rs.{amount}', 'Scan QR to Pay', f'Ref: {qr_ref}'])

def show_payment_success(order_number):
    _display(['PAYMENT SUCCESS', '', f'Order: {order_number}', 'Proceed to exit.'])

def show_exit_status(allowed, message):
    status = 'EXIT ALLOWED' if allowed else 'EXIT DENIED'
    _display([status, '', message])

def show_error(message):
    _display(['ERROR', '', message])
