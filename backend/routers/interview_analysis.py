"""
Interview Analysis - Wizard of Oz prototype endpoint.

Accepts a video upload, saves it temporarily to ./app/uploads/,
waits 5 seconds to simulate ML processing, deletes the file,
and returns hardcoded metrics.
"""

import asyncio
import os
import uuid

from fastapi import APIRouter, HTTPException, UploadFile, File
from app.ml.process_audio import extract_audio_and_transcribe


UPLOAD_DIR = os.path.join("app", "uploads")

router = APIRouter()


@router.post("/analyze-interview")
async def analyze_interview(video: UploadFile = File(...)):
    """
    Prototype endpoint: accepts a video file, simulates ML analysis (5s delay),
    and returns hardcoded metrics. No real processing is performed.
    """
    # Validate that the uploaded file is a video
    if not video.content_type or not video.content_type.startswith("video/"):
        raise HTTPException(
            status_code=422,
            detail=f"Invalid file type '{video.content_type}'. Please upload a video file.",
        )

    # Ensure upload directory exists
    os.makedirs(UPLOAD_DIR, exist_ok=True)

    # Build a unique filename to avoid collisions
    ext = os.path.splitext(video.filename or "upload")[1] or ".mp4"
    temp_filename = f"{uuid.uuid4().hex}{ext}"
    temp_path = os.path.join(UPLOAD_DIR, temp_filename)

    # Save the file to disk
    try:
        contents = await video.read()
        with open(temp_path, "wb") as f:
            f.write(contents)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to save video: {exc}")

    # Process audio and transcript
    try:
        # Run ML processing in a separate thread so it doesn't block the async loop
        ml_results = await asyncio.to_thread(extract_audio_and_transcribe, temp_path)
        filler_words_count = ml_results["filler_words_count"]
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"ML processing failed: {exc}")
    finally:
        # Clean up the temporary video file
        try:
            os.remove(temp_path)
        except OSError:
            pass  # Best-effort cleanup

    # Return mix of real and Wizard-of-Oz metrics
    return {"score": 85, "filler_words": filler_words_count, "blinks": 12}
