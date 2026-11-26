"""Shared game catalog and default persisted profile schema."""

from __future__ import annotations

from typing import Any

GAME_CATALOG: tuple[dict[str, str], ...] = (
    {"id": "cricket", "name": "Hand Cricket", "category": "Turn-based"},
    {"id": "rps", "name": "Rock Paper Scissors", "category": "Turn-based"},
    {"id": "duel", "name": "Thumb Fight", "category": "Tap challenge"},
    {"id": "tictactoe", "name": "Tic Tac Toe", "category": "Turn-based"},
    {"id": "tap", "name": "Tap Challenge", "category": "Timed"},
    {"id": "football", "name": "Football Tap", "category": "Tap challenge"},
    {"id": "toss", "name": "Paper Toss", "category": "Timing"},
    {"id": "basketball", "name": "Basketball Shoot", "category": "Skill challenge"},
    {"id": "fruit", "name": "Fruit Slice", "category": "Timed"},
    {"id": "balloon", "name": "Balloon Pop", "category": "Timed"},
)


def default_profile() -> dict[str, Any]:
    """Return a fresh local profile using the fields from the React store."""
    return {
        "user": None,
        "clans": [],
        "activeParty": None,
        "notifications": [],
        "currentGame": None,
        "currentMode": None,
        "settings": {
            "musicVolume": 0.5,
            "sfxVolume": 0.7,
            "muteAll": False,
            "isDarkMode": True,
            "language": "en",
        },
    }


def create_guest(name: str = "Player") -> dict[str, Any]:
    """Create an offline guest. This intentionally does not claim real auth."""
    clean_name = name.strip()[:32] or "Player"
    return {
        "id": "guest-local",
        "name": clean_name,
        "avatar": "",
        "xp": 0,
        "level": 1,
        "division": "Rookie",
        "arenaDays": 0,
        "diamonds": 0,
        "winRatio": 0.0,
        "joinedDate": "Local profile",
        "country": "",
        "rank": 0,
        "clanId": None,
        "seasonPassXp": 0,
        "stats": {
            "gamesPlayed": 0,
            "wins": 0,
            "coins": 0,
            "highScores": {},
            "perfectSwishes": {},
            "highestCombos": {},
        },
        "inventory": [],
        "equipped": {"ball": None, "trail": None, "frame": None, "title": None, "arena": None},
        "questProgress": {},
        "achievements": [],
        "notifications": [],
        "dailyRewards": {"lastClaimed": None, "streak": 0},
    }


def normalize_profile(raw: Any) -> dict[str, Any]:
    """Normalize current app data and tolerate an exported Zustand envelope."""
    if not isinstance(raw, dict):
        raise ValueError("Profile export must be a JSON object.")
    # Zustand persist wraps app state as {"state": ..., "version": ...}.
    source = raw.get("state", raw)
    if not isinstance(source, dict):
        raise ValueError("Profile export does not contain a valid state object.")

    profile = default_profile()
    profile.update({key: source[key] for key in profile if key in source})
    profile["settings"] = {**profile["settings"], **(source.get("settings") or {})}

    user = profile.get("user")
    if user is not None:
        if not isinstance(user, dict):
            raise ValueError("The profile user field must be an object or null.")
        normalized_user = create_guest(str(user.get("name") or "Player"))
        normalized_user.update(user)
        stats = {**normalized_user["stats"], **(user.get("stats") or {})}
        for field in ("highScores", "perfectSwishes", "highestCombos"):
            stats[field] = stats.get(field) or {}
        normalized_user["stats"] = stats
        normalized_user["equipped"] = {**create_guest()["equipped"], **(user.get("equipped") or {})}
        normalized_user["inventory"] = user.get("inventory") or []
        normalized_user["questProgress"] = user.get("questProgress") or {}
        normalized_user["achievements"] = user.get("achievements") or []
        normalized_user["notifications"] = user.get("notifications") or []
        normalized_user["dailyRewards"] = {
            **create_guest()["dailyRewards"],
            **(user.get("dailyRewards") or {}),
        }
        profile["user"] = normalized_user

    for field in ("clans", "notifications"):
        if not isinstance(profile.get(field), list):
            profile[field] = []
    return profile
