"""Tests for safe local persistence and React profile import."""

import json

from handpicks.models import create_guest, default_profile
from handpicks.repository import JsonProfileRepository


def test_repository_loads_empty_then_saves_atomically(tmp_path) -> None:
    path = tmp_path / "data" / "profile.json"
    repository = JsonProfileRepository(path)
    assert repository.load()["user"] is None
    profile = default_profile()
    profile["user"] = create_guest("Local test")
    repository.save(profile)
    assert repository.load()["user"]["name"] == "Local test"
    assert list(path.parent.iterdir()) == [path]


def test_import_accepts_zustand_json_envelope() -> None:
    payload = json.dumps({"state": {"user": {"name": "React player", "stats": {"wins": 2}}}, "version": 0})
    imported = JsonProfileRepository.import_json(payload)
    assert imported["user"]["name"] == "React player"
    assert imported["user"]["stats"]["wins"] == 2


def test_import_rejects_invalid_json() -> None:
    try:
        JsonProfileRepository.import_json("not JSON")
    except ValueError as exc:
        assert "valid JSON" in str(exc)
    else:
        raise AssertionError("Invalid JSON should fail with a helpful message.")
