import time
from fastapi import APIRouter, File, HTTPException, UploadFile
from app.config import settings
from app.models import ApiResponse, StorylineResponse
from app.services.analysis_engine import analyze_transactions
from app.services.parser import CsvValidationError, parse_csv

router = APIRouter()
storyline_store: dict[str, dict[str, object]] = {}


@router.post("/api/analyze", response_model=ApiResponse)
async def analyze(file: UploadFile = File(...)) -> ApiResponse:
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are supported")

    try:
        content = await file.read()
        text = content.decode("utf-8")
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Unable to read CSV") from exc

    start_time = time.perf_counter()

    try:
        transactions = parse_csv(text)
    except CsvValidationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    response, storylines = analyze_transactions(transactions, settings)
    processing_time = time.perf_counter() - start_time
    response["analysis"]["summary"]["processing_time_seconds"] = float(
        round(processing_time, 2)
    )
    storyline_store.clear()
    storyline_store.update(storylines)

    return response


@router.get("/storyline/{ring_id}", response_model=StorylineResponse)
async def get_storyline(ring_id: str) -> StorylineResponse:
    storyline = storyline_store.get(ring_id)
    if not storyline:
        raise HTTPException(status_code=404, detail="Storyline not found")
    return storyline
