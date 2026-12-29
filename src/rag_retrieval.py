
import faiss
import numpy as np
from functools import lru_cache

from src.rag_documents import (
    load_documents,
    split_documents,
    get_embeddings
)


@lru_cache(maxsize=1)
def build_vector_store():
    chunks = split_documents(load_documents())
    model = get_embeddings()

    vectors = model.embed_documents(
        [chunk.page_content for chunk in chunks]
    )

    vectors = np.array(vectors, dtype="float32")

    index = faiss.IndexFlatIP(vectors.shape[1])
    index.add(vectors)

    return index, chunks, model


def retrieve_documents(question, k=3):
    index, chunks, model = build_vector_store()

    vector = np.array(
        [model.embed_query(question)],
        dtype="float32"
    )

    scores, indices = index.search(vector, min(k, len(chunks)))

    results = []

    for score, i in zip(scores[0], indices[0]):
        results.append({
            "content": chunks[i].page_content,
            "source": chunks[i].metadata["source"],
            "score": float(score)
        })

    return results
