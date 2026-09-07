"""약관 PDF -> 조항 단위 구조화 + 문장 <-> bbox 좌표 매핑.

핵심: PyMuPDF `get_text("dict")` 가 주는 라인별 bbox(PDF 좌표, 좌상단 원점)를
그대로 프론트 형광펜 오버레이 좌표로 쓴다. 프론트는 렌더 배율만 곱하면 된다.
"""
from __future__ import annotations

import re
from pathlib import Path

import fitz  # PyMuPDF

# "제12조", "제12조(보험금의 지급)", "제12조의2" 등.
# 앞의 "(?:\d+\s*[-–]\s*)?" 는 "제2-2조", "제2-2조의7" 처럼 관-조 하이픈 표기(다권종 특약
# 약관에서 흔함)를 위한 것 -- 없으면 "제2-2조"가 전혀 매칭되지 않아 조항 경계를 못 잡는다.
CLAUSE_RE = re.compile(r"제\s*(?:\d+\s*[-–]\s*)?(\d+)\s*조(?:\s*의\s*\d+)?\s*(?:\(([^)]*)\))?")


def _norm(s: str) -> str:
    return re.sub(r"\s+", "", s or "")


def structure_policy(pdf_path: Path) -> dict:
    doc = fitz.open(pdf_path)
    pages: list[dict] = []
    lines: list[dict] = []  # 전체 라인 평탄화 목록

    for pno in range(len(doc)):
        page = doc[pno]
        pages.append({"page": pno, "width": round(page.rect.width, 2), "height": round(page.rect.height, 2)})
        data = page.get_text("dict")
        for block in data.get("blocks", []):
            if block.get("type") != 0:  # 0 = 텍스트
                continue
            for ln in block.get("lines", []):
                text = "".join(sp["text"] for sp in ln.get("spans", [])).strip()
                if not text:
                    continue
                x0, y0, x1, y1 = ln["bbox"]
                lines.append({"page": pno, "text": text, "bbox": [round(x0, 2), round(y0, 2), round(x1, 2), round(y1, 2)]})

    doc.close()

    # 라인들을 조항 버킷으로 묶는다
    clauses: list[dict] = []
    cur: dict | None = None
    for ln in lines:
        m = CLAUSE_RE.search(ln["text"])
        if m:
            if cur:
                clauses.append(cur)
            cur = {"no": int(m.group(1)), "title": (m.group(2) or "").strip(), "page": ln["page"], "lines": [ln]}
        elif cur:
            cur["lines"].append(ln)
        else:
            cur = {"no": 0, "title": "서문", "page": ln["page"], "lines": [ln]}
    if cur:
        clauses.append(cur)

    for c in clauses:
        c["text"] = " ".join(l["text"] for l in c["lines"])

    return {"pages": pages, "clauses": clauses, "line_count": len(lines)}


def _trigrams(s: str) -> set[str]:
    if len(s) < 3:
        return {s} if s else set()
    return {s[i : i + 3] for i in range(len(s) - 2)}


def _overlap(a: str, b: str) -> float:
    ga, gb = _trigrams(a), _trigrams(b)
    if not ga or not gb:
        return 0.0
    return len(ga & gb) / len(ga | gb)


def find_highlights(structure: dict, sentences: list[str], color: str = "yellow") -> list[dict]:
    """LLM/fixture 가 준 발췌 문장들을 약관 라인 bbox 로 역매핑."""
    norm_lines = [(l, _norm(l["text"])) for c in structure["clauses"] for l in c["lines"]]
    hits: list[dict] = []
    for sent in sentences:
        ns = _norm(sent)
        if len(ns) < 4:
            continue
        for line, nl in norm_lines:
            if not nl:
                continue
            if nl in ns or ns in nl or _overlap(nl, ns) >= 0.55:
                hits.append({"page": line["page"], "bbox": line["bbox"], "color": color})
    return _dedupe(hits)


def keyword_search(structure: dict, keyword: str, color: str = "green") -> list[dict]:
    nk = _norm(keyword)
    if not nk:
        return []
    hits = [
        {"page": l["page"], "bbox": l["bbox"], "color": color}
        for c in structure["clauses"]
        for l in c["lines"]
        if nk in _norm(l["text"])
    ]
    return _dedupe(hits)


def _dedupe(hits: list[dict]) -> list[dict]:
    seen: set = set()
    out: list[dict] = []
    for h in hits:
        key = (h["page"], tuple(h["bbox"]))
        if key in seen:
            continue
        seen.add(key)
        out.append(h)
    return out
