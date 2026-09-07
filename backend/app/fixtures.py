"""LLM 키가 없거나 촬영 중 라이브 호출을 피하고 싶을 때 쓰는 고정 답변.

시연 전 할 일:
  1) 실제 약관 PDF 를 넣고 build_index 실행
  2) /api/policies/<id>/structure 로 조항 번호 확인 -> 아래 clause_no 수정
  3) 약관 원문에서 형광펜 칠할 문장을 그대로 복사해 highlight_sentences 에 붙여넣기
     (normalize 후 substring/trigram 매칭이라 띄어쓰기는 달라도 됨. 오타는 안 됨)

highlight_sentences 에 "붙여넣으세요" 가 남아있으면 이 프리셋은 무시되고 LLM/키워드
폴백이 대신 답한다. -> API 키를 넣었다면 프리셋 질문도 실제 LLM 을 탄다.
"""
from __future__ import annotations

FIXTURES: list[dict] = [
    {
        "match": ["위암", "암진단", "암 진단", "암보장", "암보험"],
        "answer": {
            "clause_no": 5,
            "clause_title": "암 진단보험금의 지급",
            "verdict": "보장",
            "highlight_sentences": [
                "약관 원문에서 '회사는 보험기간 중 피보험자가 암보장개시일 이후에 암으로 진단이 확정된 경우' 문장을 그대로 붙여넣으세요",
                "약관 원문에서 '암보장개시일 이후 1년 미만에 암으로 진단 확정 시 보험가입액의 50%를 지급합니다' 문장을 붙여넣으세요",
            ],
            "key_points": [
                "암 진단 시 가입금액의 100% 지급",
                "1년 미만 진단 시 50% 지급 (감액기간)",
                "기타피부암·갑상선암·제자리암은 제외",
            ],
            "personalized": "현재 가입 8개월차(감액기간)이므로, 암 진단 시 가입금액의 50%까지 보장됩니다.",
            "explanation": "위암은 약관상 '암'(악성신생물)에 포함됩니다. 보장개시일(가입 90일 이후) 이후 진단확정 시 암진단비가 지급되며, 가입 1년 미만이면 50%만 지급됩니다.",
        },
    },
    {
        "match": ["뇌혈관", "뇌출혈", "뇌졸중", "뇌경색"],
        "answer": {
            "clause_no": 6,
            "clause_title": "뇌출혈 진단보험금의 지급",
            "verdict": "제외",
            "highlight_sentences": [
                "약관 원문에서 '뇌출혈로 진단확정된 경우 …을 지급합니다' 문장과, 뇌경색/단순 뇌혈관질환을 제외한다는 문장을 붙여넣으세요",
            ],
            "key_points": [
                "'뇌출혈'만 보장",
                "뇌경색·단순 뇌혈관질환 진단은 제외",
                "뇌혈관질환진단비 특약이 별도로 필요",
            ],
            "personalized": "현재 보유한 약관으로는 뇌경색이 보장되지 않습니다. 뇌혈관 리스크를 채우려면 특약 가입이 필요합니다.",
            "explanation": "이 약관은 '뇌출혈'만 보장하고 뇌경색·단순 뇌혈관질환 진단은 제외됩니다.",
        },
    },
    {
        "match": ["입원일당", "입원비", "입원 시", "입원하면", "입원"],
        "answer": {
            "clause_no": 7,
            "clause_title": "질병입원급여금의 지급",
            "verdict": "조건부",
            "highlight_sentences": [
                "약관 원문에서 '질병으로 입원하여 치료를 받은 경우 입원 1일당 …을 지급합니다' 문장과 '1회 입원당 180일 한도' 조건 문장을 붙여넣으세요",
            ],
            "key_points": [
                "질병 입원 1일당 정액 지급",
                "같은 원인 입원은 1회당 180일 한도",
                "퇴원 후 180일 내 재입원은 계속된 입원으로 간주",
            ],
            "personalized": "입원 시 1일당 정액이 지급되며, 같은 원인의 입원은 180일까지만 보장됩니다.",
            "explanation": "질병으로 입원하면 입원 1일당 정액이 지급되나, 같은 원인의 입원은 1회당 180일 한도가 적용됩니다.",
        },
    },
]

_PLACEHOLDER = "붙여넣으세요"


def match_fixture(question: str) -> dict | None:
    q = question.replace(" ", "")
    for fx in FIXTURES:
        if not any(m.replace(" ", "") in q for m in fx["match"]):
            continue
        answer = fx["answer"]
        # 아직 실제 약관 원문으로 안 채운 프리셋이면 LLM/키워드 폴백에 맡긴다.
        if any(_PLACEHOLDER in s for s in answer.get("highlight_sentences", [])):
            return None
        return answer
    return None
