from pydantic import BaseModel


class AskRequest(BaseModel):
    policy_id: str
    question: str
    context: str | None = None  # "가입 8개월차 · 감액기간" 같은 사용자 상황


class SearchRequest(BaseModel):
    policy_id: str
    keyword: str
