\# RAG Assistant Documentation



\## Overview



UnitGuard PK includes a Retrieval-Augmented Generation (RAG) assistant that answers electricity-related questions using the project's knowledge base.



\## Knowledge Base



The knowledge base is stored in `docs/knowledge\_base/` and contains four documents:



\- `electricity\_budget.md`

\- `appliance\_consumption.md`

\- `model\_information.md`

\- `energy\_insights.md`



These documents contain information about budget assessment, appliance optimization, machine learning models and electricity consumption patterns.



\## RAG Methodology



1\. Load the knowledge base documents.

2\. Divide documents into chunks of up to 800 characters with a 100-character overlap.

3\. Generate normalized 384-dimensional embeddings using All-MiniLM-L6-v2.

4\. Store embeddings in an in-memory FAISS index.

5\. Retrieve the three most relevant chunks for each question.

6\. Combine the retrieved context and question using LangChain.

7\. Generate an answer using GPT-OSS-20B through GroqCloud.

8\. Return the answer and retrieved source filenames.



The vector index and embedding model are cached to reduce repeated processing.



\## Implementation Files



| File | Purpose |

|---|---|

| `src/rag\_documents.py` | Document loading, chunking and embeddings |

| `src/rag\_retrieval.py` | FAISS indexing and semantic retrieval |

| `src/rag\_assistant.py` | LangChain answer generation |

| `app.py` | FastAPI integration |

| `tests/test\_rag\_api.py` | Automated API testing |



\## Setup



Install the project dependencies from `requirements.txt`.



Create a free GroqCloud API key at https://console.groq.com/keys.



Create a `.env` file in the repository root and add the GROQ\_API\_KEY environment variable. Use `.env.example` as a reference.



The actual API key must never be committed to GitHub.



The embedding model is downloaded automatically during its first use.



\## API Integration



The assistant is available through `POST /rag/ask`.



The endpoint accepts a question containing between 1 and 500 characters and returns a generated answer with retrieved source filenames.



See `docs/api\_documentation.md` for request examples and error responses.



\## Testing



Manual testing covers electricity budget calculations, appliance optimization, model information, dataset insights and out-of-scope questions.



Automated API tests use mocked assistant responses to verify request validation, response structure and error handling without consuming Groq API allowance.



\## Limitations



\- Generated answers may contain inaccuracies.

\- Retrieval scores do not represent answer accuracy.

\- Retrieved source filenames do not guarantee that every generated claim is supported.

\- The assistant is limited to the available knowledge base.

\- Answer generation requires internet connectivity and a valid API key.

\- GroqCloud usage limits may restrict public website usage.

\- Questions and retrieved context are transmitted to the external LLM provider.

\- Users should not submit sensitive personal information.

\- The assistant does not replace official electricity billing information or professional advice.

