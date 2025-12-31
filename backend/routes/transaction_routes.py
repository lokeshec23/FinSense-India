from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional
from datetime import datetime, date
from auth import get_current_user
from models import UserInDB, Transaction, MongoBaseModel
from database import db
from bson import ObjectId

router = APIRouter(prefix="/transactions", tags=["Transactions"])

class TransactionCreate(MongoBaseModel):
    amount: float
    merchant: str
    category: str
    payment_mode: str
    type: str # 'CREDIT', 'DEBIT'
    date: datetime
    description: Optional[str] = None

@router.post("/", response_model=Transaction)
async def create_transaction(
    tx: TransactionCreate,
    current_user: UserInDB = Depends(get_current_user)
):
    tx_data = tx.dict()
    tx_data["user_id"] = str(current_user.id)
    
    new_tx = await db["transactions"].insert_one(tx_data)
    created_tx = await db["transactions"].find_one({"_id": new_tx.inserted_id})
    return Transaction(**created_tx)

@router.get("/", response_model=List[Transaction])
async def get_transactions(
    search: Optional[str] = None,
    current_user: UserInDB = Depends(get_current_user)
):
    query = {"user_id": str(current_user.id)}
    if search:
        # Simple regex search
        query["$or"] = [
            {"merchant": {"$regex": search, "$options": "i"}},
            {"category": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}}
        ]
        
    cursor = db["transactions"].find(query).sort("date", -1)
    transactions = await cursor.to_list(length=100) # Limit 100 for list view
    return [Transaction(**tx) for tx in transactions]

@router.get("/stats")
async def get_dashboard_stats(current_user: UserInDB = Depends(get_current_user)):
    # Simple aggregation
    pipeline = [
        {"$match": {"user_id": str(current_user.id)}},
        {"$group": {
            "_id": "$category",
            "total": {"$sum": "$amount"},
            "count": {"$sum": 1}
        }}
    ]
    category_stats = await db["transactions"].aggregate(pipeline).to_list(length=None)
    
    # Monthly stats for bar chart
    monthly_pipeline = [
        {"$match": {"user_id": str(current_user.id)}},
        {"$group": {
             "_id": {"year": {"$year": "$date"}, "month": {"$month": "$date"}},
             "total": {"$sum": "$amount"}
        }},
        {"$sort": {"_id.year": 1, "_id.month": 1}}
    ]
    monthly_stats = await db["transactions"].aggregate(monthly_pipeline).to_list(length=12)
    
    return {
        "by_category": category_stats,
        "monthly": monthly_stats
    }
