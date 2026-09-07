# 💊 보약 (팀 26_HC136)

내가 가입한 모든 보험을 한곳에 모아 보장 상태를 한눈에 보고, 약관을 내 상황에 맞게
하이라이트받는 **개인 보험 통합 관리 플랫폼**.

시연영상용 MVP 골격. 세 기능이 하나의 React 앱 안에 탭으로 들어있다.

| 탭 | 기능 | 구현 방식 |
|----|------|-----------|
| ① 통합 리스크 프로필 | 6대 리스크 방사형 차트 + 자동 진단 코멘트 | **하드코딩 정적** (`src/lib/demoData.ts`) |
| ② 납입·보장 트래킹 | 경과기간 / 누적 납입액 / 현재 보장금액 계산 | **하드코딩 정적** (가입일만 실시간 계산) |
| ③ 약관 형광펜 | 약관 PDF에 AI가 관련 조항 하이라이트 + 쉬운 설명 | **실제 동작** (FastAPI + PyMuPDF + LLM) |

영상 스토리: ① 방사형 차트에서 "뇌혈관 비어있음" 발견 → ③ "뇌혈관 진단시?" 검색해
약관 면책 조항 확인 → ② 납입 타임라인에서 "8개월차 40만원" 확인 → 비전 마무리.

---

## 실행

### 1. 백엔드 (기능 ③)

```bash
cd backend
python -m venv .venv && source .venv/Scripts/activate   # Windows Git Bash
pip install -r requirements.txt
cp .env.example .env            # OPENAI_API_KEY 넣기 (없어도 동작, 아래 참고)

uvicorn app.main:app --reload     # http://localhost:8000
```

약관 등록은 두 가지:
- **화면에서 업로드**: ③ 탭의 "약관 PDF 업로드" 버튼 → 저장 + 조항 구조화 즉시 수행 → 바로 질문 가능
- **미리 넣어두기**: `backend/app/data/policies/` 에 PDF 복사(파일명이 policy id) 후 `python -m scripts.build_index`.
  표시용 이름은 `hanwha-cancer.json` → `{"name": "한화생명 암보험"}`

질문 답변 우선순위: **캐시 → fixtures(프리셋 3종) → OpenAI(GPT-4o) → 키워드 폴백**.
키가 없어도 프리셋 질문·키워드 검색·키워드 폴백으로 형광펜은 뜬다. 조항 선택과 쉬운
설명 문장까지 정확히 나오게 하려면 `OPENAI_API_KEY` 설정을 권장.

키가 없어도 `src/features/highlighter` 의 프리셋 질문(위암 / 뇌혈관 / 입원일당)과
키워드 검색은 `app/fixtures.py` 의 고정 답변으로 동작한다. 프리셋 답변의
`highlight_sentences` 는 실제 약관 원문 문장으로 채워 넣어야 형광펜이 정확히 붙는다.

### 2. 프론트엔드

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173  (/api 는 8000 으로 프록시)
```

---

## 촬영 전 체크리스트

- [ ] 약관 PDF 1~2개 배치 + `build_index` 완료
- [ ] `fixtures.py` 3개 답변의 `highlight_sentences` 를 실제 원문으로 교체
- [ ] 프리셋 질문 던져서 형광펜이 정확한 문장에 붙는지 확인 (안 붙으면 문장 텍스트 수정)
- [ ] LLM 라이브 호출도 한 번 태워서 캐시(`data/cache/qa/`) 생성 → 촬영 중엔 캐시로만 재생
- [ ] `demoData.ts` 의 발표 시나리오 숫자 확정
