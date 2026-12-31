# RAG Assistant Documentation

## Overview

UnitGuard PK includes a Retrieval-Augmented Generation (RAG) assistant that answers electricity-related questions using the project's knowledge base.

The assistant uses Scikit-learn TF-IDF, FAISS, LangChain and GroqCloud to retrieve relevant information and generate answers.

## Knowledge Base

The knowledge base is stored in `docs/knowledge_base/` and contains four documents:

- `electricity_budget.md`
- `appliance_consumption.md`
- `model_information.md`
- `energy_insights.md`

These documents contain information about budget assessment, appliance optimization, machine learning models and electricity consumption patterns.

## RAG Methodology

1. Load the knowledge base documents.
2. Divide documents into chunks of up to 800 characters with a 100-character overlap.
3. Convert document chunks into numerical vectors using Scikit-learn's TF-IDF vectorizer.
4. Store the vectors in an in-memory FAISS index.
5. Convert the user's question using the same TF-IDF vectorizer.
6. Retrieve up to three relevant chunks with positive similarity scores.
7. Combine the retrieved context and question using LangChain.
8. Generate an answer using GPT-OSS-20B through GroqCloud.
9. Return the answer and retrieved source filenames.

The vectorizer and FAISS index are cached to reduce repeated processing.

## Lightweight RAG Configuration

The original Sentence Transformers embedding model was replaced with TF-IDF to reduce deployment memory requirements.

TF-IDF uses word importance to represent documents numerically. The vectorizer removes common English stop words and considers both individual words and two-word phrases.

FAISS uses inner product similarity on normalized vectors, which represents cosine similarity.

The updated implementation removes the need for PyTorch, Sentence Transformers and external embedding model downloads.

This change does not affect either of the trained electricity prediction models or the appliance optimization system.

## Implementation Files

| File | Purpose |
|---|---|
| `src/rag_documents.py` | Document loading and chunking |
| `src/rag_retrieval.py` | TF-IDF vectorization and FAISS retrieval |
| `src/rag_assistant.py` | LangChain and Groq answer generation |
| `app.py` | FastAPI integration |
| `production.py` | Production API routing |
| `tests/test_rag_api.py` | Automated API testing |

## Setup

Install the project dependencies from `requirements.txt` for local development or `requirements-production.txt` for production.

Create a GroqCloud API key at https://console.groq.com/keys.

Create a `.env` file in the repository root and add the `GROQ_API_KEY` environment variable. Use `.env.example` as a reference.

For online deployment, configure the API key through the hosting platform's environment variables.

The actual API key must never be committed to GitHub.

The TF-IDF vectorizer is fitted on the local knowledge base during its first use. No external embedding model download is required.

## API Integration

The assistant is available through:

- Local backend: `POST /rag/ask`
- Production backend: `POST /api/rag/ask`

The endpoint accepts a question containing between 1 and 500 characters and returns a generated answer with retrieved source filenames.

See `docs/api_documentation.md` for request examples and error responses.

## Testing

Manual testing covers electricity budget calculations, appliance optimization, model information, dataset insights and out-of-scope questions.

The updated lightweight RAG system successfully passed the following local tests:

| Test Question | Result |
|---|---|
| How are essential appliances protected? | Correctly explained essential appliance protection. |
| Which city had the highest electricity consumption? | Identified Lahore with an average of 25.70 kWh per day in the analyzed dataset. |
| Who won the FIFA World Cup? | Reported insufficient information in the knowledge base. |

Automated API tests use mocked assistant responses to verify request validation, response structure and error handling without consuming Groq API allowance.

The lightweight RAG implementation was successfully deployed on Render. Online testing confirmed that document retrieval, answer generation, source references and out-of-scope question handling were working correctly.

## Limitations

- TF-IDF depends on word matching and may not understand synonyms or semantic relationships effectively.
- Generated answers may contain inaccuracies.
- Retrieval scores do not represent answer accuracy.
- Retrieved source filenames do not guarantee that every generated claim is supported.
- The assistant is limited to the available knowledge base.
- Answer generation requires internet connectivity and a valid API key.
- GroqCloud usage limits may restrict public website usage.
- Questions and retrieved context are transmitted to the external LLM provider.
- Users should not submit sensitive personal information.
- The assistant does not replace official electricity billing information or professional advice.

## Progressive answers in the review branch

Both endpoints reuse retrieval, the context-only instruction, model settings and filenames. The browser uses Fetch POST to read [SSE events](api_documentation.md#post-ragstream). FastAPI runs preparation in a worker thread before sending headers. LangChain streams Groq messages asynchronously. Only a nonempty response with provider finish reason `stop` completes successfully. Closing the iterator on cancellation releases the active generation path. A request already accepted by the provider may still count toward usage.

React batches updates at approximately 60 ms, renders Markdown without raw HTML, remote images or active links, and follows output while the reader is near the bottom. A retry is a separate question. Retrieved files are context, not per-claim evidence. Live verification of these changes is pending. Earlier deployment checks cover the original implementation.
