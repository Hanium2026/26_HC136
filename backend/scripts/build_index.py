"""약관 PDF -> 조항 구조화 JSON 캐시 생성.

    cd backend
    python -m scripts.build_index
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.config import settings  # noqa: E402
from app.parser import structure_policy  # noqa: E402


def main() -> None:
    pdfs = sorted(settings.policies_dir.glob("*.pdf"))
    if not pdfs:
        print(f"약관 PDF 를 {settings.policies_dir} 에 넣으세요.")
        return

    for pdf in pdfs:
        s = structure_policy(pdf)
        out = settings.structure_dir / f"{pdf.stem}.json"
        out.write_text(json.dumps(s, ensure_ascii=False, indent=1), "utf-8")
        print(f"OK  {pdf.name}: {len(s['clauses'])}개 조항 / {len(s['pages'])}페이지  ->  {out.name}")


if __name__ == "__main__":
    main()
