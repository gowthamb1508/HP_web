"""Offline unit tests for Markdown chunking and local RAG orchestration."""

from handpicks import rag
from handpicks.rag import LocalRagAssistant, cosine_similarity, split_markdown


def test_split_markdown_keeps_heading_and_splits_large_text() -> None:
    chunks = split_markdown("# Game rules\n\nChoose a number.\n\n## Scoring\n\n" + "x" * 40, "guide", max_chars=16)
    assert [chunk["heading"] for chunk in chunks] == ["Game rules", "Scoring", "Scoring", "Scoring"]
    assert max(len(chunk["text"]) for chunk in chunks) <= 16


def test_cosine_similarity_handles_basic_vectors() -> None:
    assert cosine_similarity([1.0, 0.0], [1.0, 0.0]) == 1.0
    assert cosine_similarity([1.0, 0.0], [0.0, 1.0]) == 0.0


def test_rag_answer_returns_citations_without_network(tmp_path, monkeypatch) -> None:
    guide = tmp_path / "guide.md"
    guide.write_text("# Audio settings\n\nUse the Mute All switch in Settings to silence effects.", encoding="utf-8")

    def fake_post(url, payload, timeout=120):
        if url.endswith("/api/embed"):
            return {"embeddings": [[1.0, 0.0] for _ in payload["input"]]}
        return {"message": {"content": "Use Mute All in Settings. [1]"}}

    monkeypatch.setattr(rag, "_post_json", fake_post)
    assistant = LocalRagAssistant(guide.parent)
    result = assistant.answer("How do I mute audio?")
    assert result["answer"] == "Use Mute All in Settings. [1]"
    assert result["sources"][0]["section"] == "Audio settings"
