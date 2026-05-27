from fastapi import FastAPI, File, UploadFile
from parsers.dispatcher import parse_upload
from normalizers.meta_ads import normalize_meta_ads_rows
from analyzers.performance import summarize_performance
from insights.generator import generate_insights

app = FastAPI(title="AdVista AI Analytics Service")


@app.get("/health")
def health():
    return {"status": "ok", "service": "advista-analytics"}


@app.post("/parse")
async def parse(file: UploadFile = File(...)):
    raw_rows = await parse_upload(file)
    normalized = normalize_meta_ads_rows(raw_rows)
    summary = summarize_performance(normalized)
    insights = generate_insights(normalized, audience="marketer")
    return {
        "file_name": file.filename,
        "rows": len(normalized),
        "normalized": normalized,
        "summary": summary,
        "insights": insights,
    }
