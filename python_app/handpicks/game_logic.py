"""Pure game rules and progression updates, separated from Streamlit UI."""

from __future__ import annotations

import random
from datetime import date, timedelta
from typing import Any

RPS_BEATS: dict[str, set[str]] = {
    "rock": {"scissors"},
    "paper": {"rock", "spock"},
    "scissors": {"paper"},
    "spock": {"rock", "scissors"},
}
TIC_TAC_TOE_LINES: tuple[tuple[int, int, int], ...] = (
    (0, 1, 2), (3, 4, 5), (6, 7, 8),
    (0, 3, 6), (1, 4, 7), (2, 5, 8),
    (0, 4, 8), (2, 4, 6),
)


def record_match(profile: dict[str, Any], game_id: str, won: bool, score: int = 0, coins: int = 0) -> None:
    """Apply the same fixed XP and statistics mutation as the React store."""
    user = profile.get("user")
    if not user:
        return
    stats = user.setdefault("stats", {})
    stats["gamesPlayed"] = int(stats.get("gamesPlayed", 0)) + 1
    stats["wins"] = int(stats.get("wins", 0)) + int(won)
    stats["coins"] = int(stats.get("coins", 0)) + coins
    scores = stats.setdefault("highScores", {})
    scores[game_id] = max(int(scores.get(game_id, 0)), int(score))
    user["xp"] = int(user.get("xp", 0)) + (100 if won else 20)
    user["level"] = user["xp"] // 1000 + 1
    games = max(stats["gamesPlayed"], 1)
    user["winRatio"] = round(stats["wins"] / games * 100, 1)


def resolve_hand_delivery(
    user_pick: int,
    cpu_pick: int,
    batting_user: bool,
    user_score: int,
    cpu_score: int,
) -> dict[str, Any]:
    """Resolve one Hand Cricket delivery; matching numbers mean a wicket."""
    if user_pick not in range(1, 7) or cpu_pick not in range(1, 7):
        raise ValueError("Hand Cricket picks must be integers from 1 to 6.")
    wicket = user_pick == cpu_pick
    user_runs = 0 if wicket or not batting_user else user_pick
    cpu_runs = 0 if wicket or batting_user else cpu_pick
    return {
        "wicket": wicket,
        "user_runs": user_runs,
        "cpu_runs": cpu_runs,
        "user_score": user_score + user_runs,
        "cpu_score": cpu_score + cpu_runs,
    }


def resolve_rps(user_move: str, cpu_move: str) -> str:
    """Return user, cpu, or draw for the four-move RPS rules."""
    if user_move not in RPS_BEATS or cpu_move not in RPS_BEATS:
        raise ValueError("Moves must be rock, paper, scissors, or spock.")
    if user_move == cpu_move:
        return "draw"
    return "user" if cpu_move in RPS_BEATS[user_move] else "cpu"


def tic_tac_toe_winner(board: list[str], mark: str = "X") -> bool:
    """Check whether a 9-cell board contains a winning line for mark."""
    if len(board) != 9:
        raise ValueError("A Tic Tac Toe board must contain exactly 9 cells.")
    return any(all(board[cell] == mark for cell in line) for line in TIC_TAC_TOE_LINES)


def choose_tic_tac_toe_move(board: list[str], rng: random.Random | None = None) -> int | None:
    """Choose an empty CPU square, matching the original random local opponent."""
    empty_cells = [index for index, value in enumerate(board) if value == ""]
    if not empty_cells:
        return None
    return (rng or random).choice(empty_cells)


def calculate_timed_score(taps: int, elapsed_seconds: float, duration_seconds: int) -> int:
    """Validate and return taps achieved inside a timed challenge."""
    if taps < 0 or duration_seconds <= 0 or elapsed_seconds < 0:
        raise ValueError("Tap count and elapsed time must be non-negative; duration must be positive.")
    if elapsed_seconds > duration_seconds:
        return 0
    return taps


def paper_toss_result(power: int, wind: int, target: int = 75) -> bool:
    """Evaluate the timing meter against the original narrow target window."""
    if power not in range(0, 101) or wind not in range(-10, 11):
        raise ValueError("Power must be 0–100 and wind must be -10–10.")
    return abs(power + wind - target) <= 3


def basketball_shot_result(aim: int, distance: int, rng: random.Random | None = None) -> bool:
    """Resolve a simple Streamlit-friendly aim/distance challenge.

    This is deliberately not a replacement for the React physics simulation.
    A near-center shot at short range has the best odds.
    """
    if aim not in range(-100, 101) or distance not in range(1, 6):
        raise ValueError("Aim must be -100–100 and distance must be 1–5.")
    accuracy = max(0.05, 0.9 - abs(aim) / 120 - (distance - 1) * 0.12)
    return (rng or random).random() < accuracy


def random_choice(options: list[str], rng: random.Random | None = None) -> str:
    """Choose a CPU move using an injectable random generator for tests."""
    if not options:
        raise ValueError("At least one option is required.")
    return (rng or random).choice(options)


def claim_daily_reward(profile: dict[str, Any], today: date | None = None) -> dict[str, Any]:
    """Claim one local seven-day reward, preventing a second claim on the same day."""
    user = profile.get("user")
    if not user:
        raise ValueError("Create a local player profile before claiming rewards.")
    claim_date = today or date.today()
    daily = user.setdefault("dailyRewards", {"lastClaimed": None, "streak": 0})
    previous_text = daily.get("lastClaimed")
    if previous_text == claim_date.isoformat():
        raise ValueError("Today's local reward has already been claimed.")
    previous_date = date.fromisoformat(previous_text) if previous_text else None
    streak = int(daily.get("streak", 0)) + 1 if previous_date == claim_date - timedelta(days=1) else 1
    reward_day = (streak - 1) % 7 + 1
    rewards: dict[int, tuple[str, int]] = {
        1: ("coins", 100),
        2: ("diamonds", 10),
        3: ("xp", 50),
        4: ("coins", 500),
        5: ("diamonds", 25),
        6: ("item", 1),
        7: ("item", 2),
    }
    kind, amount = rewards[reward_day]
    if kind == "coins":
        user["stats"]["coins"] = int(user["stats"].get("coins", 0)) + amount
        description = f"{amount} coins"
    elif kind == "diamonds":
        user["diamonds"] = int(user.get("diamonds", 0)) + amount
        description = f"{amount} diamonds"
    elif kind == "xp":
        user["xp"] = int(user.get("xp", 0)) + amount
        user["level"] = user["xp"] // 1000 + 1
        description = f"{amount} XP"
    else:
        item_id = "daily-legend-crate" if amount == 1 else "daily-ultimate-pack"
        if item_id not in user.setdefault("inventory", []):
            user["inventory"].append(item_id)
        description = "Legend crate" if amount == 1 else "Ultimate pack"
    daily["lastClaimed"] = claim_date.isoformat()
    daily["streak"] = streak
    return {"day": reward_day, "description": description, "streak": streak}


def purchase_cosmetic(profile: dict[str, Any], item_id: str, cost: int) -> None:
    """Purchase a local demo cosmetic using earned coins; there is no payment."""
    user = profile.get("user")
    if not user:
        raise ValueError("Create a local player profile before purchasing an item.")
    if cost < 0:
        raise ValueError("Item cost cannot be negative.")
    inventory = user.setdefault("inventory", [])
    if item_id in inventory:
        raise ValueError("This item is already in your inventory.")
    balance = int(user["stats"].get("coins", 0))
    if balance < cost:
        raise ValueError(f"Not enough coins. You have {balance}; this item costs {cost}.")
    user["stats"]["coins"] = balance - cost
    inventory.append(item_id)
