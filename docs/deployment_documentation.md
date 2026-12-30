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

## Production Verification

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