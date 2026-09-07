import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent


class Settings:
    data_dir = BASE_DIR / "data"
    policies_dir = data_dir / "policies"
    structure_dir = data_dir / "cache" / "structure"
    qa_cache_dir = data_dir / "cache" / "qa"

    openai_api_key = os.getenv("OPENAI_API_KEY", "").strip()
    openai_model = os.getenv("OPENAI_MODEL", "gpt-4o").strip()
    cors_origins = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",") if o.strip()]


settings = Settings()
settings.policies_dir.mkdir(parents=True, exist_ok=True)
settings.structure_dir.mkdir(parents=True, exist_ok=True)
settings.qa_cache_dir.mkdir(parents=True, exist_ok=True)
