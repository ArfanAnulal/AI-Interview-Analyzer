"""Interviews CRUD."""

from typing import List
from fastapi import APIRouter, Depends, HTTPException
from prisma import Prisma

from auth_utils import get_current_admin
from schemas import InterviewCreate, InterviewUpdate, InterviewOut

router = APIRouter()


@router.get("/interviews", response_model=List[InterviewOut])
async def list_interviews(candidate_id: str | None = None, admin=Depends(get_current_admin)):
    db = Prisma()
    await db.connect()
    try:
        where = {}
        if candidate_id:
            where["candidate_id"] = candidate_id
        interviews = await db.interview.find_many(where=where)
    finally:
        await db.disconnect()
    return interviews


@router.get("/interviews/{interview_id}", response_model=InterviewOut)
async def get_interview(interview_id: str, admin=Depends(get_current_admin)):
    db = Prisma()
    await db.connect()
    try:
        interview = await db.interview.find_unique(where={"interview_id": interview_id})
    finally:
        await db.disconnect()
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")
    return interview


@router.post("/interviews", response_model=InterviewOut, status_code=201)
async def create_interview(body: InterviewCreate, admin=Depends(get_current_admin)):
    db = Prisma()
    await db.connect()
    try:
        interview = await db.interview.create(
            data={
                "interview_date": body.interview_date,
                "interview_type": body.interview_type,
                "candidate_id": body.candidate_id,
            }
        )
    finally:
        await db.disconnect()
    return interview


@router.put("/interviews/{interview_id}", response_model=InterviewOut)
async def update_interview(interview_id: str, body: InterviewUpdate, admin=Depends(get_current_admin)):
    db = Prisma()
    await db.connect()
    try:
        existing = await db.interview.find_unique(where={"interview_id": interview_id})
        if not existing:
            raise HTTPException(status_code=404, detail="Interview not found")
        interview = await db.interview.update(
            where={"interview_id": interview_id},
            data=body.model_dump(exclude_unset=True),
        )
    finally:
        await db.disconnect()
    return interview


@router.delete("/interviews/{interview_id}", status_code=204)
async def delete_interview(interview_id: str, admin=Depends(get_current_admin)):
    db = Prisma()
    await db.connect()
    try:
        existing = await db.interview.find_unique(where={"interview_id": interview_id})
        if not existing:
            raise HTTPException(status_code=404, detail="Interview not found")
        await db.interview.delete(where={"interview_id": interview_id})
    finally:
        await db.disconnect()
    return None
