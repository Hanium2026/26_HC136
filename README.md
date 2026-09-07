<div align="center">

<img src="docs/images/logo-project.png" width="220" alt="보약 로고 — 내 보험, 한눈에. 보장도, 약관도 쉽게." />

<img src="docs/images/cover.png" width="100%" alt="보약 — 보험 약관 해석 및 리스크 시뮬레이션 플랫폼" />

<br/>

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](frontend)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](frontend)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)](frontend)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi&logoColor=white)](backend)
[![Python](https://img.shields.io/badge/Python-3.13-3776AB?logo=python&logoColor=white)](backend)

</div>

---

## 팀원 구성

<table>
  <tr>
    <th>정종원</th>
    <th>박주영</th>
    <th>서호진</th>
    <th>김혜중</th>
  </tr>
  <tr>
    <td><img src="https://github.com/zonxwon.png" width="120" /></td>
    <td><img src="https://github.com/jenny2e.png" width="120" /></td>
    <td><img src="https://github.com/shj1209-svg.png" width="120" /></td>
    <td><img src="https://github.com/jkzk1397.png" width="120" /></td>
  </tr>
  <tr>
    <td align="center"><a href="https://github.com/zonxwon">@zonxwon</a></td>
    <td align="center"><a href="https://github.com/jenny2e">@jenny2e</a></td>
    <td align="center"><a href="https://github.com/shj1209-svg">@shj1209-svg</a></td>
    <td align="center"><a href="https://github.com/jkzk1397">@jkzk1397</a></td>
  </tr>
  <tr>
    <td align="center">팀장 · 기획 / AI</td>
    <td align="center">프론트엔드 / AI</td>
    <td align="center">백엔드 / AI</td>
    <td align="center">백엔드 / AI</td>
  </tr>
</table>

## 목차

1. [프로젝트 소개](#프로젝트-소개)
2. [배경 및 문제의식](#1-배경-및-문제의식)
3. [핵심 컨셉](#2-핵심-컨셉)
4. [주요 기능](#3-주요-기능)
5. [사용자 시나리오](#4-사용자-시나리오-예시)
6. [기술 스택](#5-기술-스택)
7. [프로젝트 구조](#6-프로젝트-구조)
8. [신경 쓴 부분](#7-신경-쓴-부분)
9. [개선 방향](#8-개선-방향)
10. [실행 방법](#9-실행-방법)

---

## 프로젝트 소개

**내가 가입한 모든 보험(한화생명, 삼성생명 등 보험사 무관)을 한곳에 모아서, 내 보장
상태를 한눈에 보고, 약관을 내 상황에 맞게 하이라이트받고, 지금까지 얼마 냈고 지금
해지하면 얼마를 받는지까지 알 수 있는 개인 보험 통합 관리 플랫폼.**

> [!TIP]
> 기존 보험다모아 등은 "가입 전 상품 비교"에 집중되어 있고, 보험사 앱(삼성닷, 한화클릭
> 등)은 자사 상품만 보여준다. 본 플랫폼은 **가입 후 사용자 관점에서 여러 보험사를 통합
> 관리**해준다는 점이 핵심 차별점이다.

<p align="right">(<a href="#목차">맨 위로 ↑</a>)</p>

---

## 1. 배경 및 문제의식

- 사람들은 보통 여러 보험사의 보험을 분산해서 가입하고 있지만, 전체를 모아서 보는 곳이 없다.
- 약관은 수백 페이지에 달하고 어려워서, 본인이 어떤 상황에서 보장받는지 정확히 모른다.
- 보험료는 수년간 냈는데도 "지금까지 얼마 냈는지", "지금 해지하면 얼마 받는지"를 다시
  계산해보지 않으면 모른다.
- 결과적으로 "내가 무엇을 얼마만큼 보장받고 있는지"를 본인도 제대로 파악하지 못한 채 살아간다.

<p align="right">(<a href="#목차">맨 위로 ↑</a>)</p>

---

## 2. 핵심 컨셉

```mermaid
flowchart TD
    A["사용자가 가입한 보험 등록<br>한화생명 / 삼성생명 / 기타 여러 개"] --> B["약관 PDF 업로드"]
    A --> C["가입일자 / 납입료 입력"]
    B --> D["AI가 약관 분석 및 하이라이트"]
    C --> E["경과기간 / 누적 납입액 / 현재 보장금액 계산"]
    D --> F["보장 프로필 통합"]
    E --> F
    F --> G["방사형 리스크 프로필 차트"]
    F --> H["약관 맞춤 하이라이트 뷰어"]
    F --> I["납입 · 보장금 타임라인"]
```

<p align="right">(<a href="#목차">맨 위로 ↑</a>)</p>

---

## 3. 주요 기능

### 기능 1 · 다중 보험사 통합 프로필 & 방사형 리스크 진단

<div align="center">
<img src="docs/images/feature1-1.png" width="30%" alt="통합 리스크 프로필 화면" />
<img src="docs/images/feature1-2.png" width="30%" alt="보험사별 토글 화면" />
<img src="docs/images/feature1-3.png" width="30%" alt="리스크 진단 코멘트" />
</div>

사용자가 보유한 모든 보험(보험사 무관)을 등록하면, 자동으로 방사형(육각형) 차트로
보장 프로필이 만들어진다. 어떤 질병에서 보장이 충분하고, 어디서 리스크가 큰지
한눈에 보여준다.

```mermaid
flowchart LR
    A["보험 A: 한화생명 암보험"] --> D["데이터 통합"]
    B["보험 B: 삼성생명 실손보험"] --> D
    C["보험 C: 기타 특약"] --> D
    D --> E["6대 리스크별 보장금 합산<br>암 / 뇌혈관 / 심장 / 입원 / 수술 / 후유장해"]
    E --> F["방사형 차트 렌더링"]
    F --> G{"항목별 진단"}
    G -->|보장 충분| H1["이 질병은 걸려도 안심"]
    G -->|보장 부족| H2["이 질병 걸리면 많이 못 받는다 경고"]
```

**화면 구성**
- 중앙: 내 보장 방사형 차트 (모든 보험 합산)
- 하단: "뇌혈관 질환 보장이 부족합니다 (20점/100점)" 같은 자동 진단 코멘트
- 토글: 보험사별로 나눠보기 / 합쳐보기

### 기능 2 · 가입기간 기반 납입 · 보장금 트래킹

<div align="center">
<img src="docs/images/feature2-1.png" width="60%" alt="납입·보장 트래킹 화면" />
</div>

보험별 가입일, 납입료, 납입주기를 입력해두면 자동으로 **몇 개월/몇 년 경과했는지,
지금까지 누적 납입액이 얼마인지, 현재 기준 보장금액이 얼마인지**를 계산해서
보여준다 (약관상 감액/갱신 조건 반영).

```mermaid
flowchart TD
    A["입력: 가입일 / 월납입료 / 납입주기"] --> B["경과개월수 자동 계산"]
    B --> C["누적 납입액 = 월납입료 × 경과개월수"]
    B --> D{"약관상 감액/갱신 조건 조회"}
    D -->|1년 미만| E1["현재 보장금 = 기준액의 50%"]
    D -->|1년 이상| E2["현재 보장금 = 기준액 100%"]
    C --> F["대시보드 카드 출력"]
    E1 --> F
    E2 --> F
    F --> G["'가입 8개월차, 총 40만원 납부, 현재 암진단비 2,500만원 보장중'"]
```

**화면 구성**
- 가입일 입력 타임라인 (D-Day 카운트처럼)
- 누적 납입액 카운터 (월납입료 × 경과개월수)
- 현재 기준 보장금액 카드 (약관상 감액조건 반영)

### 기능 3 · 약관 맞춤 하이라이트 (형광펜)

<div align="center">
<img src="docs/images/feature3-1.png" width="45%" alt="약관 원문 하이라이트" />
<img src="docs/images/feature3-2.png" width="45%" alt="AI 요약 카드" />
</div>

각 보험의 약관 PDF를 업로드해두면, AI가 본인의 보장 범위와 관련된 조항을 찾아서
**형광펜처럼 줄을 그어서 표시**해준다. 사용자가 물어본 내용(질병명, 상황)에 맞춰
관련 조항만 강조된다.

```mermaid
flowchart LR
    A["약관 PDF 원문"] --> B["OCR/텍스트 추출"]
    B --> C["조항 단위로 구조화"]
    D["사용자 질문/상황<br>'내 암보험, 위암 걸리면 보장되나요?'"] --> E["LLM이 관련 조항 탐색"]
    C --> E
    E --> F["원문 해당 문장에 형광펜 표시"]
    F --> G["우측에 쉬운 말로 요약 카드 동시 출력"]
```

**화면 구성**
- 좌측: 약관 원문 PDF (해당 조항 노란색/빨간색/초록색 형광펜 표시)
- 우측: "이 조항이 당신 상황과 관련 있습니다" + 쉬운 설명 문장
- 검색창: "위암 진단비", "입원일당" 등 키워드로 직접 검색도 가능

<p align="right">(<a href="#목차">맨 위로 ↑</a>)</p>

---

## 4. 사용자 시나리오 (예시)

> 김현수는 한화생명 암보험과 삼성생명 실손보험 2개를 가입해서 각각 약관 PDF와
> 가입일/납입료를 입력했다.
>
> 메인 화면에서 방사형 차트를 보니, 암과 입원은 보장이 잘 되어있지만 뇌혈관
> 항목이 비어있다는 것을 발견.
>
> 궁금해서 "뇌혈관 진단시 보장되나요?"라고 검색해보니, 삼성생명 약관의 해당 조항이
> 형광펜으로 표시되며 "뇌출혈 단순 진단은 제외"라는 설명을 확인 → 뇌혈관 리스크 확인.
>
> 마지막으로 납입 타임라인에서 "한화생명 가입 8개월차, 총 40만원 납부함"을
> 확인하고 만족.

<p align="right">(<a href="#목차">맨 위로 ↑</a>)</p>

---

## 5. 기술 스택

| 구분 | 스택 |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, Chart.js, react-pdf, react-router-dom |
| Backend | FastAPI, PyMuPDF (PDF 파싱), OpenAI (GPT-4o) |
| 인프라 | (추후 배포 환경 확정 시 업데이트) |

<p align="right">(<a href="#목차">맨 위로 ↑</a>)</p>

---

## 6. 프로젝트 구조

```text
26_HC136/
├─ frontend/                    # React + TypeScript (Vite)
│  └─ src/
│     ├─ pages/                 # 탭 3개: Dashboard / Profile / Tracking / Highlighter
│     ├─ features/
│     │  ├─ radar/              # ① 방사형 리스크 차트
│     │  ├─ tracking/           # ② 납입·보장 타임라인
│     │  └─ highlighter/        # ③ 약관 형광펜 (AskBar / ExplainCard / HighlightLayer)
│     ├─ lib/                   # 시연용 데이터 (demoData.ts, highlighterDemo.ts)
│     └─ api.ts                 # 백엔드 REST 클라이언트
│
└─ backend/                     # FastAPI
   └─ app/
      ├─ main.py                # 라우터 (/api/policies, /api/ask, /api/search)
      ├─ parser.py              # PyMuPDF 기반 약관 조항 구조화 + 하이라이트 좌표 계산
      ├─ llm.py                 # 질문 → 관련 조항 판단 (캐시 → fixtures → OpenAI → 키워드 폴백)
      ├─ fixtures.py            # LLM 키 없을 때 쓰는 프리셋 답변
      └─ data/                  # 업로드된 약관 PDF / 구조화 캐시 / QA 캐시
```

<p align="right">(<a href="#목차">맨 위로 ↑</a>)</p>

---

## 7. 신경 쓴 부분

- **조항 단위 구조화** — 약관 PDF를 PyMuPDF로 파싱해 "제N조" 단위로 분리하고, 각 문장의
  페이지 내 좌표(bbox)까지 함께 저장한다. 형광펜이 요약이 아니라 실제 원문 위치 위에
  정확히 그려지는 이유.
- **답변 우선순위 설계** — 질문이 들어오면 캐시 → 프리셋(fixtures) → LLM → 키워드 폴백
  순으로 처리한다. `OPENAI_API_KEY`가 없거나 LLM 호출이 실패해도 항상 형광펜과 설명이
  나오도록 설계했다.
- **감액/갱신 조건 반영** — 단순히 "경과 개월 수"만 보여주는 게 아니라, 약관상 감액
  조건(가입 1년 미만 시 50% 지급 등)을 실제 보장금액 계산에 반영한다.

<p align="right">(<a href="#목차">맨 위로 ↑</a>)</p>

---

## 8. 개선 방향

- **RAG로 전환** — 지금은 약관 전체를 프롬프트에 그대로 넣는 방식(full-context)이라
  약관 1개(수십 페이지) 기준으로는 충분하지만, 여러 보험사 약관을 동시에 비교하거나
  약관이 100페이지를 넘어가면 조항 단위 임베딩 검색(RAG)으로 전환이 필요하다.
- **다중 사용자 지원** — 현재는 단일 세션 기준 데이터 구조. 로그인/사용자별 보험
  목록 저장 기능 추가.
- **배포 환경 확정** — 프론트/백엔드 배포 파이프라인 및 인프라 구성.

<p align="right">(<a href="#목차">맨 위로 ↑</a>)</p>

---

## 9. 실행 방법

> 빠른 데모 확인만 필요하다면 프론트엔드만 실행해도 3개 탭 전부 확인할 수 있습니다.
> 아래 백엔드 실행은 실제 약관 PDF 업로드/분석까지 붙여볼 때 필요합니다.

### 백엔드

```bash
cd backend
python -m venv .venv && source .venv/Scripts/activate   # Windows Git Bash
pip install -r requirements.txt
cp .env.example .env            # OPENAI_API_KEY 넣기 (없어도 동작, 아래 참고)

uvicorn app.main:app --reload     # http://localhost:8000
```

약관 등록은 두 가지 방법:
- **화면에서 업로드**: ③ 탭의 "약관 PDF 업로드" 버튼 → 저장 + 조항 구조화 즉시 수행 → 바로 질문 가능
- **미리 넣어두기**: `backend/app/data/policies/` 에 PDF 복사(파일명이 policy id) 후 `python -m scripts.build_index`.
  표시용 이름은 `hanwha-cancer.json` → `{"name": "한화생명 암보험"}`

질문 답변 우선순위: **캐시 → fixtures(프리셋 3종) → OpenAI(GPT-4o) → 키워드 폴백**.
키가 없어도 프리셋 질문·키워드 검색·키워드 폴백으로 형광펜은 뜬다. 조항 선택과 쉬운
설명 문장까지 정확히 나오게 하려면 `OPENAI_API_KEY` 설정을 권장한다.

### 프론트엔드

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173  (/api 는 8000 으로 프록시)
```
