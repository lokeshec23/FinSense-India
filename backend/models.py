from pydantic import BaseModel, EmailStr, Field, GetCoreSchemaHandler
from pydantic_core import core_schema
from typing import List, Optional, Any
from datetime import datetime
from bson import ObjectId

class PyObjectId(ObjectId):
    @classmethod
    def __get_pydantic_core_schema__(
        cls, source_type: Any, handler: GetCoreSchemaHandler
    ) -> core_schema.CoreSchema:
        return core_schema.union_schema([
            core_schema.is_instance_schema(ObjectId),
            core_schema.chain_schema([
                core_schema.str_schema(),
                core_schema.no_info_plain_validator_function(cls.validate),
            ])
        ],
        serialization=core_schema.plain_serializer_function_ser_schema(
            lambda x: str(x)
        ))

    @classmethod
    def validate(cls, v):
        if isinstance(v, ObjectId):
            return v
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid objectid")
        return ObjectId(v)

class MongoBaseModel(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)

    model_config = {
        "populate_by_name": True,
        "arbitrary_types_allowed": True,
        "json_encoders": {ObjectId: str}
    }

# --- Shared Models ---
class BankDetail(BaseModel):
    bank_name: str
    account_number: str
    ifsc_code: str
    branch: Optional[str] = None

class Asset(BaseModel):
    name: str # e.g., "Gold", "Stocks"
    value: float

class Liability(BaseModel):
    name: str # e.g., "Home Loan"
    amount: float
    monthly_emi: Optional[float] = None

class FinancialGoal(BaseModel):
    name: str
    target_amount: float
    current_amount: float = 0
    deadline: Optional[datetime] = None

# --- User ---
class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    phone: Optional[str] = None
    dob: Optional[datetime] = None
    age: Optional[int] = None

class UserCreate(UserBase):
    password: str

class UserInDB(UserBase):
    hashed_password: str
    bank_details: List[BankDetail] = []
    assets: List[Asset] = []
    liabilities: List[Liability] = []
    financial_goals: List[FinancialGoal] = []
    
    model_config = {
        # Configuration to allow mapping from Mongo _id
        "populate_by_name": True
    }

# --- Transaction ---
class Transaction(MongoBaseModel):
    user_id: str
    date: datetime
    amount: float
    merchant: str
    category: str
    payment_mode: str # e.g. "UPI", "Credit Card"
    type: str # "CREDIT" or "DEBIT"
    receipt_image_url: Optional[str] = None
    description: Optional[str] = None

# --- API Models ---
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
