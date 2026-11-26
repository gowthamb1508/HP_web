"""Streamlit entry point for the local HandPicks Python edition."""

from __future__ import annotations

import logging
import os
from pathlib import Path

import streamlit as st

from handpicks.frontend.views import render_app
from handpicks.repository import JsonProfileRepository


PROJECT_DIR = Path(__file__).resolve().parent
ROOT_DIR = PROJECT_DIR.parent


def load_local_environment() -> None:
    """Load simple KEY=VALUE settings without adding a dotenv dependency."""
    env_file = PROJECT_DIR / ".env"
    if not env_file.exists():
        return
    for line in env_file.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("#") or "=" not in stripped:
            continue
        key, value = stripped.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip("'\""))


def main() -> None:
    """Configure logging, local storage, and start the Streamlit shell."""
    load_local_environment()
    logging.basicConfig(
        level=os.getenv("LOG_LEVEL", "INFO").upper(),
        format="%(asctime)s %(levelname)s %(name)s: %(message)s",
    )
    st.set_page_config(
        page_title="HandPicks · Python Arena",
        page_icon="🏟️",
        layout="wide",
        initial_sidebar_state="expanded",
    )
    data_path = Path(os.getenv("HANDPICKS_DATA_PATH", PROJECT_DIR / "data" / "profile.json"))
    repository = JsonProfileRepository(data_path)
    render_app(repository, str(ROOT_DIR / "knowledge"))


if __name__ == "__main__":
    main()
