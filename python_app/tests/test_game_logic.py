"""Unit tests for local game rules and progression."""

import random
from datetime import date

import pytest

from handpicks.game_logic import (
    basketball_shot_result,
    calculate_timed_score,
    claim_daily_reward,
    paper_toss_result,
    purchase_cosmetic,
    record_match,
    resolve_hand_delivery,
    resolve_rps,
    tic_tac_toe_winner,
    choose_tic_tac_toe_move,
)
from handpicks.models import create_guest, default_profile, normalize_profile


def test_hand_cricket_scores_runs_when_picks_differ() -> None:
    result = resolve_hand_delivery(4, 2, True, 3, 5)
    assert result == {"wicket": False, "user_runs": 4, "cpu_runs": 0, "user_score": 7, "cpu_score": 5}


def test_hand_cricket_matching_picks_are_a_wicket() -> None:
    result = resolve_hand_delivery(3, 3, False, 8, 6)
    assert result["wicket"] is True
    assert result["cpu_score"] == 6


def test_hand_cricket_rejects_pick_outside_one_to_six() -> None:
    with pytest.raises(ValueError):
        resolve_hand_delivery(7, 2, True, 0, 0)


def test_rps_includes_spock_rules_and_draws() -> None:
    assert resolve_rps("spock", "rock") == "user"
    assert resolve_rps("scissors", "spock") == "cpu"
    assert resolve_rps("paper", "paper") == "draw"


def test_tic_tac_toe_winner_and_random_move() -> None:
    assert tic_tac_toe_winner(["X", "X", "X", "", "O", "", "O", "", ""])
    board = ["X", "", "O", "", "X", "", "O", "", ""]
    choice = choose_tic_tac_toe_move(board, random.Random(3))
    assert choice in {1, 3, 5, 7, 8}


def test_timed_score_rejects_late_round() -> None:
    assert calculate_timed_score(12, 9.5, 10) == 12
    assert calculate_timed_score(12, 10.1, 10) == 0


def test_paper_toss_requires_power_and_wind_near_target() -> None:
    assert paper_toss_result(75, 0)
    assert not paper_toss_result(20, 0)


def test_basketball_shot_is_reproducible_with_rng() -> None:
    assert basketball_shot_result(0, 1, random.Random(1))


def test_record_match_updates_xp_level_stats_and_coins() -> None:
    profile = default_profile()
    profile["user"] = create_guest("Test")
    record_match(profile, "cricket", True, score=12, coins=25)
    user = profile["user"]
    assert user["xp"] == 100
    assert user["level"] == 1
    assert user["stats"]["gamesPlayed"] == 1
    assert user["stats"]["wins"] == 1
    assert user["stats"]["coins"] == 25
    assert user["stats"]["highScores"]["cricket"] == 12


def test_zustand_state_envelope_normalizes_missing_fields() -> None:
    migrated = normalize_profile({"state": {"user": {"name": "Old save", "stats": {"gamesPlayed": 3}}}, "version": 0})
    assert migrated["user"]["name"] == "Old save"
    assert migrated["user"]["stats"]["gamesPlayed"] == 3
    assert migrated["user"]["stats"]["perfectSwishes"] == {}
    assert migrated["user"]["equipped"]["ball"] is None


def test_daily_reward_updates_streak_and_blocks_duplicate_claim() -> None:
    profile = default_profile()
    profile["user"] = create_guest("Test")
    first = claim_daily_reward(profile, date(2026, 11, 26))
    second = claim_daily_reward(profile, date(2026, 11, 27))
    assert first == {"day": 1, "description": "100 coins", "streak": 1}
    assert second == {"day": 2, "description": "10 diamonds", "streak": 2}
    with pytest.raises(ValueError, match="already been claimed"):
        claim_daily_reward(profile, date(2026, 11, 27))


def test_cosmetic_purchase_requires_balance_and_records_item() -> None:
    profile = default_profile()
    profile["user"] = create_guest("Test")
    profile["user"]["stats"]["coins"] = 500
    purchase_cosmetic(profile, "neon-trail", 450)
    assert profile["user"]["stats"]["coins"] == 50
    assert "neon-trail" in profile["user"]["inventory"]
    with pytest.raises(ValueError, match="Not enough coins"):
        purchase_cosmetic(profile, "elite-frame", 800)
