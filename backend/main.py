from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

load_dotenv()

app = FastAPI(title="FinSense India API")

# CORS
origins = [
    "http://localhost:5173", # Vite default
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Welcome to FinSense India API"}

from routes import auth_routes, onboarding_routes, transaction_routes, ai_routes
app.include_router(auth_routes.router)
app.include_router(onboarding_routes.router)
app.include_router(transaction_routes.router)
app.include_router(ai_routes.router)
