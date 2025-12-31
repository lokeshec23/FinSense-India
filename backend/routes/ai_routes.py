from fastapi import APIRouter, UploadFile, File, HTTPException
from pydantic import BaseModel
import os
# import openai or google.generativeai

router = APIRouter(prefix="/ai", tags=["AI Intelligence"])

class ExpenseText(BaseModel):
    text: str

@router.post("/parse_expense")
async def parse_expense_text(data: ExpenseText):
    # TODO: Integrate LLM (OpenAI/Gemini)
    # text: "500 rs for petrol" -> {amount: 500, category: "Transport", merchant: "Petrol Pump"}
    
    # Mock response for now
    return {
        "amount": 500,
        "merchant": "Unknown Merchant",
        "category": "Uncategorized", 
        "date": "2023-10-27",
        "description": data.text
    }

@router.post("/scan_receipt")
async def scan_receipt(file: UploadFile = File(...)):
    # TODO: OCR integration (Tesseract or Vision API)
    content = await file.read()
    
    # Mock response
    return {
        "merchant": "Supermarket",
        "date": "2023-10-27",
        "amount": 1250.00
    }
