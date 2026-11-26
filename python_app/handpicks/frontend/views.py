"""Streamlit pages for the Python HandPicks prototype.

This layer renders forms and buttons. Rules and persistence live in other modules,
so the same behavior can be tested without launching a browser UI.
"""

from __future__ import annotations

import random
import time
from typing import Any

import streamlit as st

from handpicks.game_logic import (
    RPS_BEATS,
    basketball_shot_result,
    calculate_timed_score,
    claim_daily_reward,
    paper_toss_result,
    purchase_cosmetic,
    random_choice,
    record_match,
    resolve_hand_delivery,
    resolve_rps,
    tic_tac_toe_winner,
    choose_tic_tac_toe_move,
)
from handpicks.models import GAME_CATALOG, create_guest
from handpicks.rag import LocalRagAssistant
from handpicks.repository import JsonProfileRepository


THEME_CSS = """
<style>
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700;900&family=Rajdhani:wght@400;600;700&display=swap');
.stApp { background: radial-gradient(ellipse at 12% 0%, #14264a 0, #080c18 42%, #05070e 100%); color: #eef4ff; }
[data-testid="stSidebar"] { background: linear-gradient(180deg, #0b1324, #070a12); border-right: 1px solid #1b2b45; }
h1, h2, h3 { font-family: Orbitron, sans-serif !important; letter-spacing: .03em; }
.hp-card { border: 1px solid rgba(105, 165, 255, .22); border-radius: 18px; padding: 18px; background: linear-gradient(145deg, rgba(28,48,82,.55), rgba(9,14,26,.8)); box-shadow: 0 14px 40px rgba(0,0,0,.2); }
.hp-muted { color: #91a1bb; font-size: .9rem; }
[data-testid="stMetric"] { background: rgba(17,29,51,.7); border: 1px solid rgba(105,165,255,.18); padding: 16px; border-radius: 14px; }
.stButton > button, .stDownloadButton > button { border-radius: 11px; border: 1px solid rgba(87,160,255,.35); font-weight: 700; }
small, .stCaption { color: #9cacc4 !important; }
</style>
"""


def _save(profile: dict[str, Any], repository: JsonProfileRepository) -> None:
    repository.save(profile)
    st.session_state["profile"] = profile


def _ensure_guest(profile: dict[str, Any], repository: JsonProfileRepository) -> dict[str, Any] | None:
    if profile.get("user"):
        return profile["user"]
    st.title("Welcome to HandPicks")
    st.write("Start a local guest profile. Social sign-in in the original app was a visual placeholder, so this Python edition does not pretend to authenticate accounts.")
    with st.form("guest_login"):
        name = st.text_input("Player name", value="Player", max_chars=32)
        submitted = st.form_submit_button("Enter the local arena", type="primary")
    if submitted:
        profile["user"] = create_guest(name)
        _save(profile, repository)
        st.rerun()
    return None


def _record_and_save(profile: dict[str, Any], repository: JsonProfileRepository, game_id: str, won: bool, score: int = 0, coins: int = 0) -> None:
    record_match(profile, game_id, won, score, coins)
    _save(profile, repository)


def _new_session_game(game_id: str) -> dict[str, Any]:
    """Keep ephemeral match state in Streamlit's per-session state."""
    return {"game_id": game_id, "phase": "setup"}


def render_dashboard(profile: dict[str, Any], repository: JsonProfileRepository) -> None:
    user = profile["user"]
    stats = user["stats"]
    st.title(f"Welcome, {user['name']}")
    st.caption("Local HandPicks arena · Your progress is saved on this computer")
    left, middle, right = st.columns(3)
    left.metric("Level", user["level"], f"{user['xp']} XP")
    middle.metric("Games played", stats["gamesPlayed"], f"{stats['wins']} wins")
    right.metric("Coins", stats["coins"], f"{user['winRatio']}% win rate")

    st.subheader("Choose a game")
    columns = st.columns(2)
    for index, game in enumerate(GAME_CATALOG):
        with columns[index % 2]:
            with st.container(border=True):
                st.markdown(f"### {game['name']}")
                st.caption(game["category"])
                if st.button("Open game", key=f"dash-game-{game['id']}", use_container_width=True):
                    st.session_state["selected_game"] = game["id"]
                    st.session_state["page"] = "Games"
                    st.rerun()

    st.info("Online matchmaking, social sign-in, and live leaderboards are not connected in the original project. This version runs as a local single-player learning app.")
    st.subheader("Arena quick actions")
    actions = st.columns(3)
    for label, page, column in [
        ("Daily reward", "Daily Rewards", actions[0]),
        ("Lucky spin", "Lucky Spin", actions[1]),
        ("Demo emporium", "Emporium", actions[2]),
    ]:
        with column:
            if st.button(label, key=f"quick-{page}", use_container_width=True):
                st.session_state["page"] = page
                st.rerun()


def render_games(profile: dict[str, Any], repository: JsonProfileRepository) -> None:
    st.title("Game library")
    names = {game["id"]: game["name"] for game in GAME_CATALOG}
    game_ids = list(names)
    selected = st.selectbox(
        "Select a game",
        game_ids,
        format_func=lambda game_id: names[game_id],
        index=game_ids.index(st.session_state.get("selected_game", game_ids[0])) if st.session_state.get("selected_game") in game_ids else 0,
    )
    st.session_state["selected_game"] = selected
    st.divider()
    renderer = {
        "cricket": _game_cricket,
        "rps": _game_rps,
        "tictactoe": _game_tic_tac_toe,
        "tap": _game_tap_challenge,
        "duel": _game_thumb_fight,
        "football": _game_football,
        "toss": _game_paper_toss,
        "basketball": _game_basketball,
        "fruit": _game_fruit_slice,
        "balloon": _game_balloon_pop,
    }
    renderer[selected](profile, repository)


def _game_cricket(profile: dict[str, Any], repository: JsonProfileRepository) -> None:
    st.header("🏏 Hand Cricket")
    st.caption("Pick 1–6. Matching the CPU's number is a wicket. A Python turn-based redesign of the original game.")
    match = st.session_state.get("cricket_match")
    if not match or match.get("finished"):
        with st.form("cricket_setup"):
            overs = st.selectbox("Overs", [1, 2, 3, 5, 10])
            batting_first = st.radio("Choose your role", ["Bat first", "Bowl first"], horizontal=True)
            start = st.form_submit_button("Start match", type="primary")
        if start:
            st.session_state["cricket_match"] = {
                "overs": overs,
                "innings": 1,
                "user_batting": batting_first == "Bat first",
                "user_score": 0,
                "cpu_score": 0,
                "user_balls": 0,
                "cpu_balls": 0,
                "user_wickets": 0,
                "cpu_wickets": 0,
                "target": None,
                "finished": False,
            }
            st.rerun()
        return

    batting_user = match["user_batting"] if match["innings"] == 1 else not match["user_batting"]
    st.write(f"Innings {match['innings']} · You are **{'batting' if batting_user else 'bowling'}**")
    st.write(f"You: **{match['user_score']}/{match['user_wickets']}** · CPU: **{match['cpu_score']}/{match['cpu_wickets']}** · Balls: {match['user_balls'] if batting_user else match['cpu_balls']}/{match['overs'] * 6}")
    if match["target"]:
        st.info(f"Chase target: {match['target']}")

    picks = st.columns(6)
    for number, column in enumerate(picks, start=1):
        with column:
            if st.button(str(number), key=f"cricket-pick-{number}", use_container_width=True):
                cpu = random.randint(1, 6)
                outcome = resolve_hand_delivery(number, cpu, batting_user, match["user_score"], match["cpu_score"])
                match["user_score"] = outcome["user_score"]
                match["cpu_score"] = outcome["cpu_score"]
                if batting_user:
                    match["user_balls"] += 1
                    match["user_wickets"] += int(outcome["wicket"])
                else:
                    match["cpu_balls"] += 1
                    match["cpu_wickets"] += int(outcome["wicket"])
                st.session_state["cricket_match"] = match
                st.toast(f"You picked {number}; CPU picked {cpu}. " + ("Wicket!" if outcome["wicket"] else "Runs scored."))
                balls = match["user_balls"] if batting_user else match["cpu_balls"]
                innings_done = outcome["wicket"] or balls >= match["overs"] * 6
                if match["target"] and batting_user:
                    innings_done = innings_done or match["user_score"] >= match["target"]
                if innings_done:
                    if match["innings"] == 1:
                        first_score = match["user_score"] if match["user_batting"] else match["cpu_score"]
                        match["target"] = first_score + 1
                        match["innings"] = 2
                        st.session_state["cricket_match"] = match
                        st.toast(f"Innings complete. Target: {match['target']}")
                    else:
                        won = match["user_score"] > match["cpu_score"]
                        match["finished"] = True
                        _record_and_save(profile, repository, "cricket", won, match["user_score"], 250 if won else 0)
                        st.success("You won the match! +100 XP and 250 coins." if won else "Match complete. +20 XP.")
                st.rerun()
    if st.button("Abandon / reset match", key="cricket-reset"):
        st.session_state.pop("cricket_match", None)
        st.rerun()


def _game_rps(profile: dict[str, Any], repository: JsonProfileRepository) -> None:
    st.header("✊ Rock Paper Scissors")
    st.caption("Best-of series with the local CPU. Spock is included as in the React game.")
    state = st.session_state.setdefault("rps_match", {"wins": 0, "losses": 0, "draws": 0, "best_of": 3})
    state["best_of"] = st.selectbox("Series length", [3, 5, 7, 11], index=[3, 5, 7, 11].index(state["best_of"]))
    options = list(RPS_BEATS)
    cols = st.columns(4)
    for move, col in zip(options, cols, strict=True):
        with col:
            if st.button(move.title(), key=f"rps-{move}", use_container_width=True):
                cpu = random_choice(options)
                winner = resolve_rps(move, cpu)
                st.session_state["rps_last"] = f"You chose {move}; CPU chose {cpu}. Round: {winner}."
                if winner == "user":
                    state["wins"] += 1
                elif winner == "cpu":
                    state["losses"] += 1
                else:
                    state["draws"] += 1
                target = state["best_of"] // 2 + 1
                if state["wins"] >= target or state["losses"] >= target:
                    won = state["wins"] > state["losses"]
                    _record_and_save(profile, repository, "rps", won, state["wins"], 100 if won else 0)
                    st.success("Series won! +100 XP and 100 coins." if won else "Series lost. +20 XP.")
                    state.update({"wins": 0, "losses": 0, "draws": 0})
                st.session_state["rps_match"] = state
                st.rerun()
    if st.session_state.get("rps_last"):
        st.info(st.session_state["rps_last"])
    st.write(f"Series score — You {state['wins']} · CPU {state['losses']} · Draws {state['draws']}")
    if st.button("Reset series", key="rps-reset"):
        st.session_state["rps_match"] = {"wins": 0, "losses": 0, "draws": 0, "best_of": state["best_of"]}
        st.rerun()


def _game_tic_tac_toe(profile: dict[str, Any], repository: JsonProfileRepository) -> None:
    st.header("⭕ Tic Tac Toe")
    board = st.session_state.setdefault("ttt_board", [""] * 9)
    finished = st.session_state.get("ttt_finished", False)
    st.caption("Take turns with a simple random-move CPU, matching the original game behavior.")
    for row in range(3):
        cols = st.columns(3)
        for col in range(3):
            index = row * 3 + col
            with cols[col]:
                if st.button(board[index] or "·", key=f"ttt-{index}", disabled=finished or bool(board[index]), use_container_width=True):
                    board[index] = "X"
                    if tic_tac_toe_winner(board, "X"):
                        st.session_state["ttt_finished"] = True
                        _record_and_save(profile, repository, "tictactoe", True, 1, 50)
                        st.success("You won! +100 XP and 50 coins.")
                    elif all(board):
                        st.session_state["ttt_finished"] = True
                        _record_and_save(profile, repository, "tictactoe", False, 0)
                        st.info("Draw. +20 XP.")
                    else:
                        cpu_move = choose_tic_tac_toe_move(board)
                        if cpu_move is not None:
                            board[cpu_move] = "O"
                        if tic_tac_toe_winner(board, "O"):
                            st.session_state["ttt_finished"] = True
                            _record_and_save(profile, repository, "tictactoe", False, 0)
                            st.info("CPU won. +20 XP.")
                        elif all(board):
                            st.session_state["ttt_finished"] = True
                            _record_and_save(profile, repository, "tictactoe", False, 0)
                            st.info("Draw. +20 XP.")
                    st.session_state["ttt_board"] = board
                    st.rerun()
    if st.button("New board", key="ttt-reset"):
        st.session_state["ttt_board"] = [""] * 9
        st.session_state["ttt_finished"] = False
        st.rerun()


def _game_tap_challenge(profile: dict[str, Any], repository: JsonProfileRepository) -> None:
    st.header("⚡ Tap Challenge")
    st.write("Enter the taps you made during a 10- or 30-second challenge. The Streamlit redesign records the score after the timed round.")
    with st.form("tap-score"):
        duration = st.radio("Challenge duration", [10, 30], horizontal=True)
        taps = st.number_input("Taps completed", min_value=0, max_value=10_000, value=0, step=1)
        submitted = st.form_submit_button("Submit round", type="primary")
    if submitted:
        score = calculate_timed_score(int(taps), float(duration), duration)
        _record_and_save(profile, repository, "tap", score > 0, score, min(score, 50))
        st.success(f"Recorded {score} taps. Local demo reward: {min(score, 50)} coins.")


def _game_thumb_fight(profile: dict[str, Any], repository: JsonProfileRepository) -> None:
    st.header("👍 Thumb Fight")
    state = st.session_state.setdefault("thumb_fight", {"player_hp": 100, "cpu_hp": 100, "turns": 0})
    st.progress(max(0, state["player_hp"]) / 100, text=f"Your energy: {state['player_hp']} / 100")
    st.progress(max(0, state["cpu_hp"]) / 100, text=f"CPU energy: {state['cpu_hp']} / 100")
    if state["player_hp"] > 0 and state["cpu_hp"] > 0:
        if st.button("Tap to attack", type="primary"):
            state["cpu_hp"] -= random.randint(8, 24)
            if state["cpu_hp"] > 0:
                state["player_hp"] -= random.randint(5, 18)
            state["turns"] += 1
            if state["player_hp"] <= 0 or state["cpu_hp"] <= 0:
                won = state["cpu_hp"] <= 0
                _record_and_save(profile, repository, "duel", won, state["turns"], 75 if won else 0)
                st.session_state["thumb_result"] = "Victory" if won else "Defeat"
            st.session_state["thumb_fight"] = state
            st.rerun()
    else:
        st.success(f"{st.session_state.get('thumb_result', 'Match complete')}.")
    if st.button("Start new fight"):
        st.session_state["thumb_fight"] = {"player_hp": 100, "cpu_hp": 100, "turns": 0}
        st.rerun()


def _game_football(profile: dict[str, Any], repository: JsonProfileRepository) -> None:
    st.header("⚽ Football Tap")
    state = st.session_state.setdefault("football_match", {"goals": 0, "shots": 0})
    st.write(f"Shots: {state['shots']} / 5 · Goals: {state['goals']}")
    lane = st.radio("Pick a shooting lane", ["Left", "Center", "Right"], horizontal=True)
    if state["shots"] < 5 and st.button("Take shot", type="primary"):
        keeper = random_choice(["Left", "Center", "Right"])
        scored = lane != keeper
        state["shots"] += 1
        state["goals"] += int(scored)
        st.session_state["football_match"] = state
        st.toast("GOAL!" if scored else f"Saved by the keeper ({keeper}).")
        if state["shots"] == 5:
            won = state["goals"] >= 3
            _record_and_save(profile, repository, "football", won, state["goals"], 75 if won else 0)
            st.success("Challenge complete. " + ("You won!" if won else "Try again!"))
        st.rerun()
    if st.button("Reset penalty challenge"):
        st.session_state["football_match"] = {"goals": 0, "shots": 0}
        st.rerun()


def _game_paper_toss(profile: dict[str, Any], repository: JsonProfileRepository) -> None:
    st.header("🛩️ Paper Toss")
    st.caption("A timing-and-wind challenge. This replaces the original meter with clear numeric controls; it is not a trajectory physics simulation.")
    power = st.slider("Throw power", min_value=0, max_value=100, value=75)
    wind = random.randint(-10, 10)
    st.write(f"Current wind: **{wind:+d}**")
    if st.button("Throw paper plane", type="primary"):
        scored = paper_toss_result(power, wind)
        _record_and_save(profile, repository, "toss", scored, power if scored else 0, 20 if scored else 0)
        st.success("Perfect throw! +100 XP and 20 coins." if scored else "Missed the target. +20 XP.")


def _game_basketball(profile: dict[str, Any], repository: JsonProfileRepository) -> None:
    st.header("🏀 Basketball Shoot")
    st.warning("Streamlit cannot reproduce the original PixiJS/Matter.js canvas physics. This is a simplified aim-and-distance skill game.")
    aim = st.slider("Aim offset (center is 0)", -100, 100, 0)
    distance = st.select_slider("Shot distance", options=[1, 2, 3, 4, 5], value=1)
    if st.button("Shoot", type="primary"):
        scored = basketball_shot_result(aim, distance)
        _record_and_save(profile, repository, "basketball", scored, int(scored), 25 if scored else 0)
        st.success("Basket! +100 XP and 25 coins." if scored else "Miss. +20 XP.")


def _game_fruit_slice(profile: dict[str, Any], repository: JsonProfileRepository) -> None:
    st.header("🍉 Fruit Slice")
    st.caption("Simplified text-based round: choose how many fruits you sliced and how many bombs you hit. Original mouse-swipe animation is browser-specific.")
    with st.form("fruit-round"):
        fruits = st.number_input("Fruits sliced", min_value=0, max_value=1000, value=0)
        bombs = st.number_input("Bombs hit", min_value=0, max_value=100, value=0)
        submitted = st.form_submit_button("Finish round", type="primary")
    if submitted:
        score = max(0, int(fruits) - int(bombs) * 5)
        won = score > 0 and bombs < 3
        _record_and_save(profile, repository, "fruit", won, score, min(score, 100))
        st.success(f"Round score: {score}. " + ("+100 XP." if won else "+20 XP."))


def _game_balloon_pop(profile: dict[str, Any], repository: JsonProfileRepository) -> None:
    st.header("🎈 Balloon Pop")
    st.caption("Submit a timed-round summary. The React bubble animations and pointer-swipe behavior are not reproduced in Streamlit.")
    with st.form("balloon-round"):
        popped = st.number_input("Balloons popped", min_value=0, max_value=1000, value=0)
        elapsed = st.number_input("Seconds played", min_value=0.0, max_value=300.0, value=30.0)
        submitted = st.form_submit_button("Finish round", type="primary")
    if submitted:
        score = int(popped) if elapsed <= 30 else 0
        _record_and_save(profile, repository, "balloon", score > 0, score, min(score, 100))
        st.success(f"Round score: {score}. " + ("+100 XP." if score else "+20 XP."))


def render_stats(profile: dict[str, Any]) -> None:
    st.title("Player statistics")
    user = profile["user"]
    stats = user["stats"]
    columns = st.columns(4)
    columns[0].metric("Games", stats["gamesPlayed"])
    columns[1].metric("Wins", stats["wins"])
    columns[2].metric("Win rate", f"{user['winRatio']}%")
    columns[3].metric("XP / level", f"{user['xp']} / {user['level']}")
    high_scores = stats.get("highScores", {})
    if high_scores:
        st.subheader("Best scores")
        st.dataframe([{"Game": key, "Best score": value} for key, value in high_scores.items()], use_container_width=True, hide_index=True)
    else:
        st.info("Play a game to see local high scores here.")


def render_achievements(profile: dict[str, Any]) -> None:
    st.title("Achievements")
    achievements = profile["user"].get("achievements", [])
    if not achievements:
        st.info("This profile has no unlocked achievements. The React store also starts with an empty list and does not currently calculate unlocks.")
        return
    for achievement in achievements:
        st.write(("🏆 " if achievement.get("unlocked") else "🔒 ") + achievement.get("title", "Achievement"))
        st.caption(achievement.get("description", ""))


def render_settings(profile: dict[str, Any], repository: JsonProfileRepository) -> None:
    st.title("Settings")
    settings = profile["settings"]
    st.caption("Preferences are saved in the local Python profile. This Streamlit edition has no browser audio player, so volume values are stored but do not control sound output.")
    settings["musicVolume"] = st.slider("Music volume", 0.0, 1.0, float(settings.get("musicVolume", 0.5)), 0.05)
    settings["sfxVolume"] = st.slider("Effects volume", 0.0, 1.0, float(settings.get("sfxVolume", 0.7)), 0.05)
    settings["muteAll"] = st.toggle("Mute all", value=bool(settings.get("muteAll", False)))
    settings["isDarkMode"] = st.toggle("Dark appearance", value=bool(settings.get("isDarkMode", True)))
    settings["language"] = st.selectbox("Language", ["en"], format_func=lambda _: "English (only language currently configured)")
    if st.button("Save settings", type="primary"):
        _save(profile, repository)
        st.success("Settings saved locally.")


def render_clan(profile: dict[str, Any], repository: JsonProfileRepository) -> None:
    st.title("Clan HQ · local demo")
    st.warning("The original clan lobby is mock UI; there is no server, real roster, online chat, or clan matchmaking.")
    user = profile["user"]
    current = next((clan for clan in profile.get("clans", []) if clan["id"] == user.get("clanId")), None)
    if current:
        st.subheader(f"[{current['tag']}] {current['name']}")
        st.write(current.get("motto", ""))
        if st.button("Leave local clan"):
            user["clanId"] = None
            _save(profile, repository)
            st.rerun()
    else:
        with st.form("create-clan"):
            name = st.text_input("Clan name", max_chars=40)
            tag = st.text_input("Clan tag", max_chars=6)
            submitted = st.form_submit_button("Create local clan")
        if submitted and name.strip() and tag.strip():
            clan = {
                "id": f"clan-{int(time.time())}",
                "name": name.strip(),
                "tag": tag.strip().upper(),
                "avatar": "",
                "level": 1,
                "xp": 0,
                "members": [{"id": user["id"], "role": "leader"}],
                "motto": "Local learning demo",
                "isPublic": False,
                "trophies": 0,
            }
            profile.setdefault("clans", []).append(clan)
            user["clanId"] = clan["id"]
            _save(profile, repository)
            st.success("Local demo clan created.")
            st.rerun()


def render_tournaments() -> None:
    st.title("Tournaments · demo data")
    st.warning("The displayed competitions in the React app are hardcoded examples, not live events. No online registration or bracket service exists.")
    for title, description in [
        ("Elite Basketball Cup", "Example global event · 2,450 players shown in the mock UI"),
        ("Clan War Premier", "Example regional event · no live clan service"),
        ("Street Cricket Open", "Example friends event · local practice only"),
    ]:
        with st.container(border=True):
            st.subheader(title)
            st.write(description)
            st.caption("Demo display only — not accepting registrations.")


def render_season_pass(profile: dict[str, Any]) -> None:
    st.title("Season Pass · demo")
    user = profile["user"]
    level = max(1, user["xp"] // 1000 + 1)
    progress = user["xp"] % 1000
    st.metric("Local level", level, f"{progress}/1000 XP to next level")
    st.progress(progress / 1000)
    st.info("The React screen shows a fixed Season 04 layout. Premium purchasing and reward claims are not connected, so this Python version reports local XP only and does not simulate purchases.")


def render_inventory(profile: dict[str, Any]) -> None:
    st.title("Inventory")
    st.caption("Local profile inventory; no online store or payment integration is present.")
    inventory = profile["user"].get("inventory", [])
    if not inventory:
        st.info("No items are recorded in this local profile yet.")
    else:
        st.write(inventory)


def render_daily_rewards(profile: dict[str, Any], repository: JsonProfileRepository) -> None:
    st.title("Daily login rewards")
    st.caption("Local-only prototype reward schedule. It does not make server-side or paid rewards.")
    daily = profile["user"].get("dailyRewards", {})
    st.metric("Current streak", daily.get("streak", 0), "days")
    st.write("Day 1: 100 coins · Day 2: 10 diamonds · Day 3: 50 XP · Day 4: 500 coins · Day 5: 25 diamonds · Days 6–7: demo items")
    if daily.get("lastClaimed") == time.strftime("%Y-%m-%d"):
        st.success("Today's local reward has already been claimed.")
    elif st.button("Claim today's local reward", type="primary"):
        try:
            reward = claim_daily_reward(profile)
            _save(profile, repository)
            st.success(f"Day {reward['day']}: {reward['description']} added to your local profile.")
            st.rerun()
        except ValueError as exc:
            st.error(str(exc))


def render_lucky_spin(profile: dict[str, Any], repository: JsonProfileRepository) -> None:
    st.title("Lucky spin · local demo")
    st.caption("The React screen displayed a random result but did not connect it to player progress. This version awards a small local demo coin reward.")
    if st.button("Spin once", type="primary"):
        reward = random.choice([25, 50, 75, 100, 150])
        profile["user"]["stats"]["coins"] = int(profile["user"]["stats"].get("coins", 0)) + reward
        _save(profile, repository)
        st.success(f"You won {reward} local demo coins.")


def render_store(profile: dict[str, Any], repository: JsonProfileRepository) -> None:
    st.title("Emporium · local demo items")
    st.warning("These are local cosmetic examples only. No payment, real-money purchase, or online store is connected.")
    st.metric("Coin balance", profile["user"]["stats"].get("coins", 0))
    items = [
        ("neon-trail", "Neon Trail", "Victory trail cosmetic", 450),
        ("elite-frame", "Elite Frame", "Profile frame cosmetic", 800),
        ("arena-emote", "Arena Emote", "Match celebration", 300),
    ]
    columns = st.columns(3)
    for (item_id, name, description, cost), column in zip(items, columns, strict=True):
        with column:
            with st.container(border=True):
                st.subheader(name)
                st.caption(description)
                st.write(f"{cost} coins")
                if st.button("Owned" if item_id in profile["user"].get("inventory", []) else "Buy with coins", key=f"buy-{item_id}", disabled=item_id in profile["user"].get("inventory", [])):
                    try:
                        purchase_cosmetic(profile, item_id, cost)
                        _save(profile, repository)
                        st.success(f"{name} added to inventory.")
                        st.rerun()
                    except ValueError as exc:
                        st.error(str(exc))


def render_quests(profile: dict[str, Any]) -> None:
    st.title("Quests · demo objectives")
    stats = profile["user"]["stats"]
    objectives = [
        ("Play 3 matches", stats.get("gamesPlayed", 0), 3),
        ("Win 3 matches", stats.get("wins", 0), 3),
        ("Reach level 5", profile["user"].get("level", 1), 5),
    ]
    for title, progress, goal in objectives:
        st.write(f"**{title}** — {min(progress, goal)} / {goal}")
        st.progress(min(1.0, progress / goal))
    st.caption("These local objective counters are derived from real profile stats. The React quest rewards are mock values and are not granted here.")


def render_assistant(knowledge_dir: str) -> None:
    st.title("Arena Assistant · local RAG")
    assistant = st.session_state.setdefault("rag_assistant", LocalRagAssistant(knowledge_dir))
    status = assistant.health()
    if not status["ollama_running"]:
        st.error("Ollama is not running. Open the Ollama app, then refresh this page.")
        return
    if not status["configured"]:
        missing = []
        if not status["chat_model_installed"]:
            missing.append(f"`ollama pull {assistant.chat_model}`")
        if not status["embedding_model_installed"]:
            missing.append(f"`ollama pull {assistant.embedding_model}`")
        st.warning("Install the missing model(s): " + ", ".join(missing))
        return

    history = st.session_state.setdefault("assistant_history", [])
    for item in history:
        with st.chat_message(item["role"]):
            st.markdown(item["content"])
            if item.get("sources"):
                st.caption("Sources: " + ", ".join(source["section"] for source in item["sources"]))
    question = st.chat_input("Ask about games, settings, or app navigation")
    if question:
        st.chat_message("user").markdown(question)
        try:
            answer = assistant.answer(question, history)
            with st.chat_message("assistant"):
                st.markdown(answer["answer"])
                if answer["sources"]:
                    st.caption("Sources: " + ", ".join(source["section"] for source in answer["sources"]))
            history.extend([
                {"role": "user", "content": question},
                {"role": "assistant", "content": answer["answer"], "sources": answer["sources"]},
            ])
            st.session_state["assistant_history"] = history[-16:]
        except (RuntimeError, ValueError) as exc:
            st.error(str(exc))


def render_data_portability(profile: dict[str, Any], repository: JsonProfileRepository) -> None:
    st.title("Profile backup and migration")
    st.write("Download this Python profile as JSON, or import a JSON export of the React app's Zustand store. Import replaces the current local profile.")
    st.download_button(
        "Download profile JSON",
        data=repository.export_json(profile),
        file_name="handpicks-profile.json",
        mime="application/json",
        type="primary",
    )
    upload = st.file_uploader("Import React or Python profile JSON", type=["json"])
    if upload is not None and st.button("Replace profile with imported data", type="secondary"):
        try:
            imported = repository.import_json(upload.getvalue().decode("utf-8"))
            _save(imported, repository)
            st.success("Profile imported and saved.")
            st.rerun()
        except (UnicodeDecodeError, ValueError) as exc:
            st.error(str(exc))
    if st.button("Sign out of local profile"):
        profile["user"] = None
        _save(profile, repository)
        st.rerun()


def render_app(repository: JsonProfileRepository, knowledge_dir: str) -> None:
    """Render application shell and route between Streamlit-native pages."""
    st.markdown(THEME_CSS, unsafe_allow_html=True)
    if "profile" not in st.session_state:
        st.session_state["profile"] = repository.load()
    profile = st.session_state["profile"]
    if _ensure_guest(profile, repository) is None:
        return

    pages = ["Dashboard", "Games", "Statistics", "Achievements", "Settings", "Daily Rewards", "Lucky Spin", "Clan HQ", "Tournaments", "Season Pass", "Emporium", "Inventory", "Quests", "Arena Assistant", "Profile backup"]
    current_page = st.session_state.get("page", "Dashboard")
    if current_page not in pages:
        current_page = "Dashboard"
    with st.sidebar:
        st.markdown("# 🏟️ HandPicks")
        st.caption(f"Local player · {profile['user']['name']}")
        page = st.radio("Navigate", pages, index=pages.index(current_page), label_visibility="collapsed")
        st.session_state["page"] = page
        st.divider()
        st.caption("Python + Streamlit learning edition")

    if page == "Dashboard":
        render_dashboard(profile, repository)
    elif page == "Games":
        render_games(profile, repository)
    elif page == "Statistics":
        render_stats(profile)
    elif page == "Achievements":
        render_achievements(profile)
    elif page == "Settings":
        render_settings(profile, repository)
    elif page == "Daily Rewards":
        render_daily_rewards(profile, repository)
    elif page == "Lucky Spin":
        render_lucky_spin(profile, repository)
    elif page == "Clan HQ":
        render_clan(profile, repository)
    elif page == "Tournaments":
        render_tournaments()
    elif page == "Season Pass":
        render_season_pass(profile)
    elif page == "Inventory":
        render_inventory(profile)
    elif page == "Emporium":
        render_store(profile, repository)
    elif page == "Quests":
        render_quests(profile)
    elif page == "Arena Assistant":
        render_assistant(knowledge_dir)
    elif page == "Profile backup":
        render_data_portability(profile, repository)
