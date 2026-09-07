"""약관 조항 + 사용자 질문 -> 관련 조항 / 형광펜 문장 / 핵심 내용 / 내 상황 적용.

우선순위: 캐시(data/cache/qa) -> fixtures -> OpenAI 호출 -> 키워드 폴백.
좌표(highlights)는 매번 parser.find_highlights 로 새로 계산해 붙인다.
"""
from __future__ import annotations

import hashlib
import json
import re

from .config import settings
from .fixtures import match_fixture
from .parser import find_highlights, keyword_search

SYSTEM_PROMPT = """너는 보험 약관 분석 도우미다. 사용자의 질문/상황과 아래 약관 조항 목록을 보고
가장 관련 있는 조항 하나를 골라 아래 JSON 형식으로만 답하라. 다른 텍스트는 쓰지 마라.

{
  "clause_no": <조항 번호, 정수>,
  "clause_title": "<조항 제목, 없으면 빈 문자열>",
  "verdict": "보장" | "제외" | "조건부",
  "highlight_sentences": ["약관 원문에 그대로 등장하는 핵심 문장 1~3개"],
  "key_points": ["이 조항의 요점을 짧게 3개 내외"],
  "personalized": "사용자 상황(context)에 맞춰 '현재 ~이므로 ~까지 보장됩니다' 형태의 1~2문장",
  "explanation": "비전문가가 이해할 수 있는 2~3문장 설명"
}

highlight_sentences 는 반드시 제공된 약관 원문에서 그대로 발췌해야 한다. 요약/의역 금지.
context 가 없으면 personalized 는 일반적인 안내로 채운다."""

_VERDICT_COLOR = {"보장": "yellow", "제외": "red", "조건부": "green"}


def ask(policy_id: str, structure: dict, question: str, context: str | None = None) -> dict:
    cache_file = settings.qa_cache_dir / f"{_key(policy_id, question, context)}.json"
    if cache_file.exists():
        answer = json.loads(cache_file.read_text("utf-8"))
    else:
        answer = _generate(structure, question, context)
        cache_file.write_text(json.dumps(answer, ensure_ascii=False, indent=2), "utf-8")

    color = _VERDICT_COLOR.get(answer.get("verdict"), "yellow")
    highlights = find_highlights(structure, answer.get("highlight_sentences", []), color)

    clause = next((c for c in structure["clauses"] if c["no"] == answer.get("clause_no")), None)
    if clause and not highlights:  # 문장 매칭 실패 시 조항 첫 줄이라도 표시
        first = clause["lines"][0]
        highlights = [{"page": first["page"], "bbox": first["bbox"], "color": color}]
    if not highlights:  # 조항도 못 잡은 경우 질문 키워드로라도 형광펜
        highlights = _keyword_fallback(structure, question)

    return {
        "clause_no": answer.get("clause_no", 0),
        "clause": (
            {"no": clause["no"], "title": clause["title"] or answer.get("clause_title", ""), "page": clause["page"]}
            if clause
            else None
        ),
        "verdict": answer.get("verdict", "조건부"),
        "explanation": answer.get("explanation", ""),
        "key_points": answer.get("key_points", []),
        "personalized": answer.get("personalized", ""),
        "highlight_sentences": answer.get("highlight_sentences", []),
        "highlights": highlights,
        "pages": structure["pages"],
    }


def _key(policy_id: str, question: str, context: str | None) -> str:
    raw = f"{policy_id}::{question.strip()}::{(context or '').strip()}"
    return hashlib.sha1(raw.encode()).hexdigest()[:16]


_TOKEN_RE = re.compile(r"[가-힣A-Za-z]{2,}")
_STOPWORDS = {
    "보장", "되나요", "된다", "얼마", "인가요", "경우", "어떻게", "무엇", "있나요",
    "받을", "받나요", "관련", "때는", "때에", "그리고", "하면", "라고", "대해",
}


def _keyword_fallback(structure: dict, question: str) -> list[dict]:
    toks = sorted({t for t in _TOKEN_RE.findall(question) if t not in _STOPWORDS}, key=len, reverse=True)
    hits: list[dict] = []
    for tok in toks[:3]:
        hits.extend(keyword_search(structure, tok, "yellow"))
    return hits[:40]


def _generate(structure: dict, question: str, context: str | None) -> dict:
    fx = match_fixture(question)
    if fx:
        return dict(fx)
    if not settings.openai_api_key:
        return {
            "clause_no": 0,
            "clause_title": "",
            "verdict": "조건부",
            "highlight_sentences": [],
            "key_points": [],
            "personalized": "",
            "explanation": "(LLM 키 미설정) 프리셋 질문을 쓰거나 backend/.env 에 OPENAI_API_KEY 를 넣으세요.",
        }
    try:
        return _call_openai(structure, question, context)
    except Exception as exc:  # noqa: BLE001 - 데모에서는 원인만 노출
        return {
            "clause_no": 0,
            "clause_title": "",
            "verdict": "조건부",
            "highlight_sentences": [],
            "key_points": [],
            "personalized": "",
            "explanation": f"LLM 호출 실패: {exc}",
        }


def _call_openai(structure: dict, question: str, context: str | None) -> dict:
    from openai import OpenAI

    client = OpenAI(api_key=settings.openai_api_key)
    clause_blob = "\n".join(
        f'[{c["no"]}조 {c["title"]}] {c["text"][:600]}' for c in structure["clauses"] if c["no"] > 0
    )[:12000]

    user_msg = f"약관 조항:\n{clause_blob}\n\n질문/상황: {question}"
    if context:
        user_msg += f"\n사용자 상황(context): {context}"

    resp = client.chat.completions.create(
        model=settings.openai_model,
        temperature=0,
        response_format={"type": "json_object"},
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_msg},
        ],
    )
    return json.loads(resp.choices[0].message.content)
