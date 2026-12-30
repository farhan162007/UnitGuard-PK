
from pathlib import Path
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_huggingface import HuggingFaceEmbeddings

KNOWLEDGE_PATH = Path(__file__).resolve().parents[1] / "docs" / "knowledge_base"


def load_documents():
    documents = []

    for file in sorted(KNOWLEDGE_PATH.glob("*.md")):
        documents.append(Document(
            page_content=file.read_text(encoding="utf-8-sig"),
            metadata={"source": file.name}
        ))

    return documents


def split_documents(documents):
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=800,
        chunk_overlap=100
    )

    return splitter.split_documents(documents)


def get_embeddings():
    return HuggingFaceEmbeddings(
        model_name="sentence-transformers/all-MiniLM-L6-v2",
        model_kwargs={"device": "cpu"},
        encode_kwargs={"normalize_embeddings": True}
    )
