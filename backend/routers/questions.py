"""Question CRUD, scoped to admin."""

from typing import List
from fastapi import APIRouter, Depends, HTTPException
from prisma import Prisma

from auth_utils import get_current_admin
from schemas import QuestionCreate, QuestionUpdate, QuestionOut

router = APIRouter()


@router.get("/questions", response_model=List[QuestionOut])
async def list_questions(admin=Depends(get_current_admin)):
    db = Prisma()
    await db.connect()
    try:
        # Only list questions created by this admin
        questions = await db.question.find_many(where={"admin_id": admin.admin_id})
    finally:
        await db.disconnect()
    return questions


@router.get("/questions/{question_id}", response_model=QuestionOut)
async def get_question(question_id: str, admin=Depends(get_current_admin)):
    db = Prisma()
    await db.connect()
    try:
        question = await db.question.find_unique(where={"question_id": question_id})
    finally:
        await db.disconnect()
    
    # Ensure question belongs to admin
    if not question or question.admin_id != admin.admin_id:
        raise HTTPException(status_code=404, detail="Question not found")
    return question


@router.post("/questions", response_model=QuestionOut, status_code=201)
async def create_question(body: QuestionCreate, admin=Depends(get_current_admin)):
    db = Prisma()
    await db.connect()
    try:
        question = await db.question.create(
            data={
                "text": body.text,
                "answer": body.answer,
                "category": body.category,
                "difficulty": body.difficulty,
                "admin_id": admin.admin_id,
            }
        )
    finally:
        await db.disconnect()
    return question


@router.put("/questions/{question_id}", response_model=QuestionOut)
async def update_question(question_id: str, body: QuestionUpdate, admin=Depends(get_current_admin)):
    db = Prisma()
    await db.connect()
    try:
        existing = await db.question.find_unique(where={"question_id": question_id})
        if not existing or existing.admin_id != admin.admin_id:
            raise HTTPException(status_code=404, detail="Question not found")
            
        update_data = body.model_dump(exclude_unset=True)
        question = await db.question.update(
            where={"question_id": question_id},
            data=update_data,
        )
    finally:
        await db.disconnect()
    return question


@router.delete("/questions/{question_id}", status_code=204)
async def delete_question(question_id: str, admin=Depends(get_current_admin)):
    db = Prisma()
    await db.connect()
    try:
        existing = await db.question.find_unique(where={"question_id": question_id})
        if not existing or existing.admin_id != admin.admin_id:
            raise HTTPException(status_code=404, detail="Question not found")
        await db.question.delete(where={"question_id": question_id})
    finally:
        await db.disconnect()
    return None
