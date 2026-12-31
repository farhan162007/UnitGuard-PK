# Production Deployment Documentation

## Hosting Platform

UnitGuard PK is deployed on Render using a Docker-based web service.

## Production Architecture

The application uses a multi-stage Docker build.

The frontend stage builds the React application using Node.js and Vite. The backend stage installs the required Python dependencies and runs FastAPI.

FastAPI serves both the production frontend and backend API through a single web service.

## Environment Configuration

The GROQ_API_KEY environment variable is configured securely through the Render dashboard.

API keys and local environment files are excluded from GitHub.

## Lightweight RAG Deployment

The original Sentence Transformers implementation was replaced with Scikit-learn TF-IDF to reduce production memory requirements.

FAISS, LangChain and GroqCloud remain part of the RAG system.

Unnecessary PyTorch and Hugging Face dependencies were removed from the production configuration.

## Original release verification

The following components were verified after deployment:

- Electricity budget assessment.
- Appliance selection and usage optimization.
- Billing-cycle consumption prediction.
- AC electricity consumption prediction.
- Energy Insights and ML Lab.
- RAG question answering and source references.
- Handling of out-of-scope questions.

## Deployment Limitations

The application uses a free hosting service. Cold starts, resource limitations and external API usage limits may affect response times and availability.

## Redeployment

Production updates are integrated into the main branch through reviewed pull requests.

Render deploys the latest production version automatically when auto-deployment is enabled. Manual redeployment is also available through the Render dashboard.
## Review build

The enhancement has only been tested locally. Node 26 slim builds the client. A scratch stage collects only runtime files for a single copy into the Python image. BuildKit accepts an optional trust bundle during dependency installation for networks with a local certificate authority. No trust bundle is copied into the runtime. The standard build needs no secret on directly trusted networks.

Keep the production API mount and single worker. Proxies should pass `text/event-stream` progressively without buffering or transforming it. Test the timing of `/api/rag/stream` separately on any approved staging service. Never include local research exports in a published client. See the [review report](platform_enhancement_report.md).
