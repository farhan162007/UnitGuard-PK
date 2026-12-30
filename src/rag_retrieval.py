from functools import lru_cache
from sklearn.feature_extraction.text import TfidfVectorizer
import numpy as np
import faiss

from src.rag_documents import load_documents, split_documents


@lru_cache(maxsize=1)
def build_vector_store():
    chunks = split_documents(load_documents())

    texts = [chunk.page_content for chunk in chunks]

    vectorizer = TfidfVectorizer(
        stop_words="english",
        ngram_range=(1, 2)
    )

    vectors = vectorizer.fit_transform(texts)
    vectors = vectors.toarray().astype("float32")

    index = faiss.IndexFlatIP(vectors.shape[1])
    index.add(vectors)

    return index, chunks, vectorizer


def retrieve_documents(question, k=3):
    index, chunks, vectorizer = build_vector_store()

    query = vectorizer.transform([question])
    query = query.toarray().astype("float32")

    scores, indices = index.search(query, min(k, len(chunks)))

    results = []

    for score, i in zip(scores[0], indices[0]):
        if i >= 0 and score > 0:
            results.append({
                "content": chunks[i].page_content,
                "source": chunks[i].metadata["source"],
                "score": float(score)
            })

    return results