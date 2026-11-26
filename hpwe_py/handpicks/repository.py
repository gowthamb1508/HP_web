"""Local JSON persistence and explicit browser-export import/export helpers."""

from __future__ import annotations

import json
import os
import tempfile
from pathlib import Path
from typing import Any

from .models import default_profile, normalize_profile


class JsonProfileRepository:
    """Store one local learning-app profile using atomic JSON replacement."""

    def __init__(self, path: Path | str):
        self.path = Path(path).expanduser()

    def load(self) -> dict[str, Any]:
        """Load a saved profile, or return an empty profile on first launch."""
        if not self.path.exists():
            return default_profile()
        try:
            return normalize_profile(json.loads(self.path.read_text(encoding="utf-8")))
        except (json.JSONDecodeError, OSError, ValueError) as exc:
            raise ValueError(f"Could not load local profile at {self.path}: {exc}") from exc

    def save(self, profile: dict[str, Any]) -> None:
        """Atomically write profile data; avoid partially written saves."""
        normalized = normalize_profile(profile)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        temp_name: str | None = None
        try:
            with tempfile.NamedTemporaryFile(
                "w", encoding="utf-8", dir=self.path.parent, delete=False
            ) as temp_file:
                json.dump(normalized, temp_file, indent=2, ensure_ascii=False)
                temp_file.write("\n")
                temp_name = temp_file.name
            os.replace(temp_name, self.path)
        finally:
            if temp_name and os.path.exists(temp_name):
                os.unlink(temp_name)

    @staticmethod
    def export_json(profile: dict[str, Any]) -> str:
        """Serialize the whole profile for backup or migration."""
        return json.dumps(normalize_profile(profile), indent=2, ensure_ascii=False)

    @staticmethod
    def import_json(payload: str) -> dict[str, Any]:
        """Import raw app state or a Zustand {state, version} export."""
        try:
            raw = json.loads(payload)
        except json.JSONDecodeError as exc:
            raise ValueError(f"The selected file is not valid JSON: {exc.msg}.") from exc
        return normalize_profile(raw)
