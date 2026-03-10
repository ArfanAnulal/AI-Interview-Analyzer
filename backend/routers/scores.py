"""EvaluationScore CRUD."""

from typing import List
from fastapi import APIRouter, Depends, HTTPException
from prisma import Prisma

from auth_utils import get_current_admin
from schemas import EvaluationScoreCreate, EvaluationScoreUpdate, EvaluationScoreOut

router = APIRouter()


@router.get("/scores", response_model=List[EvaluationScoreOut])
async def list_scores(candidate_id: str | None = None, admin=Depends(get_current_admin)):
    db = Prisma()
    await db.connect()
    try:
        where = {}
        if candidate_id:
            where["candidate_id"] = candidate_id
        scores = await db.evaluationscore.find_many(where=where)
    finally:
        await db.disconnect()
    return scores


@router.get("/scores/{score_id}", response_model=EvaluationScoreOut)
async def get_score(score_id: str, admin=Depends(get_current_admin)):
    db = Prisma()
    await db.connect()
    try:
        score = await db.evaluationscore.find_unique(where={"score_id": score_id})
    finally:
        await db.disconnect()
    if not score:
        raise HTTPException(status_code=404, detail="Score not found")
    return score


@router.post("/scores", response_model=EvaluationScoreOut, status_code=201)
async def create_score(body: EvaluationScoreCreate, admin=Depends(get_current_admin)):
    db = Prisma()
    await db.connect()
    try:
        score = await db.evaluationscore.create(
            data={
                "technical_score": body.technical_score,
                "communication_score": body.communication_score,
                "overall_score": body.overall_score,
                "candidate_id": body.candidate_id,
            }
        )
    finally:
        await db.disconnect()
    return score


@router.put("/scores/{score_id}", response_model=EvaluationScoreOut)
async def update_score(score_id: str, body: EvaluationScoreUpdate, admin=Depends(get_current_admin)):
    db = Prisma()
    await db.connect()
    try:
        existing = await db.evaluationscore.find_unique(where={"score_id": score_id})
        if not existing:
            raise HTTPException(status_code=404, detail="Score not found")
        score = await db.evaluationscore.update(
            where={"score_id": score_id},
            data=body.model_dump(exclude_unset=True),
        )
    finally:
        await db.disconnect()
    return score


@router.delete("/scores/{score_id}", status_code=204)
async def delete_score(score_id: str, admin=Depends(get_current_admin)):
    db = Prisma()
    await db.connect()
    try:
        existing = await db.evaluationscore.find_unique(where={"score_id": score_id})
        if not existing:
            raise HTTPException(status_code=404, detail="Score not found")
        await db.evaluationscore.delete(where={"score_id": score_id})
    finally:
        await db.disconnect()
    return None
