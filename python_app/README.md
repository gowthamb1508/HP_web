# HandPicks Python Learning Edition

A local Streamlit redesign of the React HandPicks game hub. The original React/Vite application and Android project remain untouched. This Python version keeps local profile progression, core rules for all ten games, browser-save JSON import/export, and the Ollama-powered guide assistant. It does not claim that mock online/social services are live.

## Requirements

- Python 3.12 or newer
- Ollama for the local RAG assistant (optional if you only want games)
- The original repository's `knowledge/` Markdown guides for assistant answers

## Install and run on macOS

From the `python_app/` directory:

```sh
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
cp .env.example .env
streamlit run app.py
```

In another terminal, install and start Ollama, then download the models:

```sh
ollama pull qwen2.5:3b
ollama pull nomic-embed-text
```

The assistant runs Ollama locally at `http://localhost:11434` by default. It requires no OpenAI key and makes no paid hosted-model calls. The first assistant question embeds Markdown files; model inference uses local memory and CPU/GPU. If Ollama is unavailable, the rest of the app still works and the assistant explains what is missing.

## Data, backup, and React migration

The profile is written atomically to `data/profile.json` inside this project. The local `data/` directory is Git-ignored. Use **Profile backup** in the sidebar to download a backup or import a React/Zustand JSON export. Import replaces the Python profile, so make a backup first. The importer accepts either a raw state object or Zustand's `{ "state": ..., "version": ... }` envelope and supplies defaults for fields absent from older saves.

This app is a local single-user prototype. It has no hosted database, real account login, cloud synchronization, payments, live matchmaking, or multi-user authorization. Do not put credentials in the profile export.

## Test

With the virtual environment active and the working directory set to `python_app/`:

```sh
python -m pytest -q
```

The tests cover deterministic game rules, profile progression, Zustand-save normalization, atomic JSON persistence, Markdown chunking, cosine similarity, and RAG responses using a mocked local Ollama HTTP call. They do not download models or make network requests.

## Project map and data flow

```text
app.py
  -> handpicks/frontend/views.py      Streamlit pages and user interaction
  -> handpicks/game_logic.py          Pure game rules and progression updates
  -> handpicks/repository.py          Local JSON persistence and React-save import/export
  -> handpicks/rag.py                 Markdown chunks -> Ollama embeddings -> cosine retrieval -> Ollama answer
  -> data/profile.json                Local profile save (created on first save)
  -> ../knowledge/*.md                Existing app guides used by the local assistant
```

### Important modules

- `handpicks/models.py`: defines the game catalog, a fresh guest profile, and normalization for old React saves. Data normalization is similar to validating records at the start of an ETL pipeline: malformed input is rejected and optional fields receive safe defaults.
- `handpicks/game_logic.py`: contains UI-independent game rules. For example, Hand Cricket takes two picks and a batting role, then returns a new score and wicket result. Injecting a seeded random generator makes CPU behavior reproducible in tests.
- `handpicks/repository.py`: owns the persistence boundary. It writes to a temporary file and atomically renames it, reducing the chance a crash leaves a partial save.
- `handpicks/frontend/views.py`: uses Streamlit forms, columns, session state, and page navigation. Streamlit reruns the script after interactions; durable profile state is saved through the repository, while an in-progress round is kept in Streamlit session state.
- `handpicks/rag.py`: splits Markdown by headings, embeds chunks with Ollama's embedding model, ranks by cosine similarity, supplies the most relevant chunks to the local chat model, and returns source sections. The index is cached in memory until a guide file changes.
- `tests/`: verifies important rules and data boundaries without requiring a browser or a running model.

### Feature migration map

| Original React feature | Python replacement or limitation |
| --- | --- |
| Splash, guest entry, dashboard and navigation | Streamlit sidebar and local guest profile; no external authentication is claimed. |
| Zustand local state | Python profile dictionaries plus atomic JSON file persistence. |
| Browser local progress | JSON profile; explicit import accepts Zustand exports and export creates a portable backup. |
| Stats and local score updates | Python progression service updates games, wins, XP, levels, coins and high scores. |
| Daily login and lucky spin | Local-only reward flows with streak tracking, duplicate-claim protection and profile updates; these were not connected to progression in the React app. |
| Hand Cricket | Turn-based Streamlit buttons for toss-role choice, overs, number picks, innings, wickets and chase target. |
| Rock Paper Scissors | Best-of-3/5/7/11 with Rock/Paper/Scissors/Spock CPU rules. |
| Tic Tac Toe | 3x3 Streamlit board and random legal CPU move. |
| Thumb Fight | Turn-based attack and energy values; no animation/tap-speed effect. |
| Tap Challenge | Timed-round score submission; Streamlit is not a high-frequency tap timer. |
| Football Tap | Five-shot lane/keeper challenge instead of animated ball motion. |
| Paper Toss | Power/wind target challenge; not the original trajectory animation. |
| Basketball Shoot | Simplified aim/distance probability challenge; original PixiJS/Matter.js physics is not reproduced. |
| Fruit Slice and Balloon Pop | Round-summary forms; no browser mouse-swipe animation or continuous spawn loop. |
| Settings | Persisted values; Streamlit edition has no equivalent browser audio output. |
| Achievements and quests | Shows imported achievements and live local stat-derived objectives; original unlock/reward catalogs were mostly mocked. |
| Clan, tournament, season pass, inventory, emporium | Local clan creation, local coin cosmetic purchases, and profile views; online events, payments and placeholder rewards are explicitly labeled demos. |
| Arena Assistant | Python local RAG client using the same Ollama models and existing Markdown guide base. |
| Framer Motion, GSAP, canvas, Pixi, Matter.js, Howler | Not directly portable to Streamlit. This is a UI/gameplay redesign, not a pixel-perfect conversion. |
| Android Gradle project | Left untouched; it remains a separate native project and is not launched by this Streamlit app. |

## Learning exercises

1. Add a new pure game rule to `game_logic.py`, then test normal, edge, and invalid inputs before wiring a Streamlit control.
2. Add a profile field in `models.py`; make sure `normalize_profile` handles old exports that do not contain it.
3. Add a Markdown guide heading under the original `knowledge/` directory and ask the assistant a question that should retrieve it.
4. Add a RAG unit test by mocking `_post_json`; do not require a live model in automated tests.
5. Experiment with changing the Ollama chat model in `.env`, then compare response quality, load time and memory use.

## Database and production notes

A relational database is not justified for the current single-user local profile. If the project becomes multi-user, define identity, authorization, retention and concurrency needs first; then PostgreSQL with SQLAlchemy and migrations could be appropriate. Likewise, Pandas/PySpark ETL is not required by the current app, which contains no analytics ingestion pipeline. For public deployment, a browser cannot access each visitor's local Ollama process; choose and secure a reachable model host before exposing chat to users.
