from fastapi import APIRouter, Depends, HTTPException, status
from auth import get_current_user
from models import UserInDB, BankDetail, Asset, Liability, FinancialGoal
from database import db
from typing import List
from datetime import date, datetime
from dateutil.relativedelta import relativedelta

router = APIRouter(prefix="/onboarding", tags=["Onboarding"])

@router.get("/me", response_model=UserInDB)
async def read_users_me(current_user: UserInDB = Depends(get_current_user)):
    return current_user

@router.post("/update_profile")
async def update_profile(
    bank_details: List[BankDetail] = [],
    assets: List[Asset] = [],
    liabilities: List[Liability] = [],
    goals: List[FinancialGoal] = [],
    dob: date = None,
    phone: str = None,
    current_user: UserInDB = Depends(get_current_user)
):
    update_data = {}
    
    if bank_details:
        update_data["bank_details"] = [b.dict() for b in bank_details]
    if assets:
        update_data["assets"] = [a.dict() for a in assets]
    if liabilities:
         update_data["liabilities"] = [l.dict() for l in liabilities]
    if goals:
        update_data["financial_goals"] = [g.dict() for g in goals]
    if phone:
        update_data["phone"] = phone
        
    if dob:
        # Calculate Age
        today = date.today()
        age = relativedelta(today, dob).years
        update_data["dob"] = datetime.combine(dob, datetime.min.time()) # Convert to datetime for Mongo
        update_data["age"] = age

    if not update_data:
         return {"message": "No data to update"}

    await db["users"].update_one(
        {"email": current_user.email},
        {"$set": update_data}
    )
    
    return {"message": "Profile updated successfully", "age_calculated": update_data.get("age")}
