import io
from pypdf import PdfReader
from pypdf.errors import PdfReadError
from fastapi import FastAPI, File, Form, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .parsers import detect_and_parse
from .analyzers import analyse
from .models.schemas import AnalysisReport

app = FastAPI(title="Expense Advisor API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["POST"],
    allow_headers=["*"],
)


def _extract_text(pdf_bytes: bytes, password: str | None) -> str:
    try:
        reader = PdfReader(io.BytesIO(pdf_bytes))
    except PdfReadError as e:
        raise HTTPException(status_code=400, detail=f"Could not read PDF: {e}")

    if reader.is_encrypted:
        if not password:
            raise HTTPException(status_code=400, detail="PDF is password-protected. Please provide the password.")
        success = reader.decrypt(password)
        if success == 0:
            raise HTTPException(status_code=400, detail="Incorrect PDF password.")

    return "\n".join(page.extract_text() or "" for page in reader.pages)


@app.post("/api/analyse", response_model=AnalysisReport)
async def analyse_statement(
    file: UploadFile = File(...),
    password: str | None = Form(default=None),
):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    pdf_bytes = await file.read()
    if len(pdf_bytes) > 20 * 1024 * 1024:  # 20 MB cap
        raise HTTPException(status_code=400, detail="File too large. Maximum size is 20 MB.")

    text = _extract_text(pdf_bytes, password)

    try:
        raw = detect_and_parse(text)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

    return analyse(raw)


@app.get("/api/health")
def health():
    return {"status": "ok"}
