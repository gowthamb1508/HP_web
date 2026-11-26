# Arena Assistant (local RAG) setup

The dashboard assistant now uses Ollama on your computer. It embeds Markdown knowledge files locally, retrieves the closest sections, and asks a local model to answer using those sections. No OpenAI API key or per-request AI charge is required. The model downloads use disk space, and generating answers uses your computer's memory and processor.

## First-time setup on macOS

1. Install Ollama from [ollama.com/download](https://ollama.com/download) and open the Ollama app. Keep it running while using the assistant.
2. In a terminal, download the chat model with `ollama pull qwen2.5:3b`.
3. Download the embedding model with `ollama pull nomic-embed-text`.
4. In a separate terminal, start the app API with `npm run dev:server`.
5. In another terminal, start the web app with `npm run dev`.
6. Open the Vite URL and use **Ask AI** on the dashboard.

The first assistant question creates local embeddings for the guide files and can take longer. The first model response may also be slower while Ollama loads the model into memory. After setup, `http://localhost:3001/api/health` reports whether Ollama is running and both configured models are installed. If either model is missing, the chat response tells you which `ollama pull` command to run.

## Optional configuration

The defaults are in `.env.example`. Copy it to `.env` only if you want to change the defaults. `OLLAMA_BASE_URL` defaults to `http://localhost:11434`, `OLLAMA_CHAT_MODEL` to `qwen2.5:3b`, and `OLLAMA_EMBEDDING_MODEL` to `nomic-embed-text`. No AI key is needed. The old `OPENAI_API_KEY` entry is not used by this server and can be removed from `.env`; keep any exposed key revoked.

## Knowledge base

Add or update `.md` files in `knowledge/`. The server splits Markdown sections, embeds them with the locally installed Ollama embedding model, retrieves up to four semantically relevant chunks, and returns source section names with each answer. Restart the API after editing knowledge so the in-memory index is rebuilt.

The starter guide is intentionally conservative about features that appear to be placeholders. Keep it accurate as game rules and services evolve.

## API and safeguards

- `POST /api/chat` accepts `{ "message": "...", "history": [] }` and returns `{ "answer": "...", "sources": [] }`.
- Requests are capped at 2,000 characters and 20 per minute per connecting IP in this in-memory development server.
- The server does not persist conversations. The browser keeps chat history only for the lifetime of the dashboard view.
- The model and prompts run locally, but do not send sensitive user data unless you are comfortable with your local machine processing it.
- Ollama is configured for local development. For a public deployment, host an appropriately sized model server and secure the API; each visitor's browser cannot reach your computer's `localhost` Ollama service.
- The Vite proxy is for local development only. In deployment, route `/api` to this Node server or an equivalent backend that can access the Ollama service.
