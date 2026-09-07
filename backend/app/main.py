import json
import re
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from . import llm
from .config import settings
from .parser import keyword_search, structure_policy
from .schemas import AskRequest, SearchRequest

app = FastAPI(title="보약 API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

_structures: dict[str, dict] = {}


def load_structure(policy_id: str) -> dict:
    if policy_id in _structures:
        return _structures[policy_id]

    cache_file = settings.structure_dir / f"{policy_id}.json"
    if cache_file.exists():
        data = json.loads(cache_file.read_text("utf-8"))
    else:
        pdf = settings.policies_dir / f"{policy_id}.pdf"
        if not pdf.exists():
            raise HTTPException(404, f"약관 PDF 없음: {policy_id}")
        data = structure_policy(pdf)
        cache_file.write_text(json.dumps(data, ensure_ascii=False), "utf-8")

    _structures[policy_id] = data
    return data


def _slugify(filename: str) -> str:
    stem = Path(filename).stem
    slug = re.sub(r"[^0-9A-Za-z가-힣_-]+", "-", stem).strip("-")
    return slug or "policy"


@app.get("/api/policies")
def list_policies():
    out = []
    for pdf in sorted(settings.policies_dir.glob("*.pdf")):
        pid = pdf.stem
        meta = settings.policies_dir / f"{pid}.json"
        name = json.loads(meta.read_text("utf-8")).get("name", pid) if meta.exists() else pid
        out.append({"id": pid, "name": name, "file": f"/api/policies/{pid}/file"})
    return out


@app.post("/api/policies/upload")
async def upload_policy(file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(400, "PDF 파일만 업로드할 수 있습니다.")

    pid = _slugify(file.filename)
    dest = settings.policies_dir / f"{pid}.pdf"
    dest.write_bytes(await file.read())

    # 업로드 즉시 조항 구조화 + 캐시 갱신 (질문 바로 가능)
    data = structure_policy(dest)
    (settings.structure_dir / f"{pid}.json").write_text(json.dumps(data, ensure_ascii=False), "utf-8")
    _structures[pid] = data

    return {
        "id": pid,
        "name": Path(file.filename).stem,
        "file": f"/api/policies/{pid}/file",
        "clauses": len(data["clauses"]),
        "pages": len(data["pages"]),
    }


@app.get("/api/policies/{policy_id}/file")
def policy_file(policy_id: str):
    pdf = settings.policies_dir / f"{policy_id}.pdf"
    if not pdf.exists():
        raise HTTPException(404)
    return FileResponse(pdf, media_type="application/pdf")


@app.get("/api/policies/{policy_id}/structure")
def policy_structure(policy_id: str):
    s = load_structure(policy_id)
    return {
        "pages": s["pages"],
        "clauses": [{"no": c["no"], "title": c["title"], "page": c["page"]} for c in s["clauses"]],
    }


@app.post("/api/ask")
def ask(req: AskRequest):
    return llm.ask(req.policy_id, load_structure(req.policy_id), req.question, req.context)


@app.post("/api/search")
def search(req: SearchRequest):
    s = load_structure(req.policy_id)
    hl = keyword_search(s, req.keyword)
    return {"keyword": req.keyword, "count": len(hl), "highlights": hl, "pages": s["pages"]}
