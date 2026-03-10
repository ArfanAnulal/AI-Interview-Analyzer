"""Analysis CRUD."""

from typing import List
from fastapi import APIRouter, Depends, HTTPException
from prisma import Prisma

from auth_utils import get_current_admin
from schemas import AnalysisCreate, AnalysisUpdate, AnalysisOut

router = APIRouter()


@router.get("/analysis", response_model=List[AnalysisOut])
async def list_analyses(candidate_id: str | None = None, admin=Depends(get_current_admin)):
    db = Prisma()
    await db.connect()
    try:
        where = {}
        if candidate_id:
            where["candidate_id"] = candidate_id
        analyses = await db.analysis.find_many(where=where)
    finally:
        await db.disconnect()
    return analyses


@router.get("/analysis/{analysis_id}", response_model=AnalysisOut)
async def get_analysis(analysis_id: str, admin=Depends(get_current_admin)):
    db = Prisma()
    await db.connect()
    try:
        analysis = await db.analysis.find_unique(where={"analysis_id": analysis_id})
    finally:
        await db.disconnect()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return analysis


@router.post("/analysis", response_model=AnalysisOut, status_code=201)
async def create_analysis(body: AnalysisCreate, admin=Depends(get_current_admin)):
    db = Prisma()
    await db.connect()
    try:
        analysis = await db.analysis.create(
            data={
                "facial_score": body.facial_score,
                "voice_score": body.voice_score,
                "behaviour_score": body.behaviour_score,
                "candidate_id": body.candidate_id,
            }
        )
    finally:
        await db.disconnect()
    return analysis


@router.put("/analysis/{analysis_id}", response_model=AnalysisOut)
async def update_analysis(analysis_id: str, body: AnalysisUpdate, admin=Depends(get_current_admin)):
    db = Prisma()
    await db.connect()
    try:
        existing = await db.analysis.find_unique(where={"analysis_id": analysis_id})
        if not existing:
            raise HTTPException(status_code=404, detail="Analysis not found")
        analysis = await db.analysis.update(
            where={"analysis_id": analysis_id},
            data=body.model_dump(exclude_unset=True),
        )
    finally:
        await db.disconnect()
    return analysis


@router.delete("/analysis/{analysis_id}", status_code=204)
async def delete_analysis(analysis_id: str, admin=Depends(get_current_admin)):
    db = Prisma()
    await db.connect()
    try:
        existing = await db.analysis.find_unique(where={"analysis_id": analysis_id})
        if not existing:
            raise HTTPException(status_code=404, detail="Analysis not found")
        await db.analysis.delete(where={"analysis_id": analysis_id})
    finally:
        await db.disconnect()
    return None
