import logging
import sys
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.core.config import settings
from app.database.database import test_database_connection
from app.routers import auth, users, products, categories, trolleys, cart, orders, payments, navigation, iot, exit_verification, admin

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s | %(levelname)-8s | %(name)s | %(message)s',
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title='Smart Shopping Trolley System API',
    description='Backend API for AI+IoT Smart Shopping Trolley System',
    version='1.0.0',
    docs_url='/docs',
    redoc_url='/redoc',
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(products.router)
app.include_router(categories.router)
app.include_router(trolleys.router)
app.include_router(cart.router)
app.include_router(orders.router)
app.include_router(payments.router)
app.include_router(navigation.router)
app.include_router(iot.router)
app.include_router(exit_verification.router)
app.include_router(admin.router)

@app.get('/health', tags=['Health'])
def health_check():
    return {'status': 'ok', 'service': 'smart-trolley-backend', 'version': '1.0.0'}

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f'Unhandled error: {exc}', exc_info=True)
    return JSONResponse(status_code=500, content={'success': False, 'message': 'Internal server error', 'data': None})

@app.on_event('startup')
async def startup_event():
    logger.info('Smart Trolley Backend starting...')
    test_database_connection()
    logger.info('Startup complete. Docs: /docs')
