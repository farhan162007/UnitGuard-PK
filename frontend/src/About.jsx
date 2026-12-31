import { Database, Brain, Calculator, Bot, ExternalLink, Users } from "lucide-react";

const features = [
  {
    title: "Data Science",
    icon: Database,
    text: "Household energy data cleaning, analysis and visualization.",
  },
  {
    title: "Machine Learning",
    icon: Brain,
    text: "Evaluated billing-cycle and historical AC prediction models.",
  },
  {
    title: "Smart Optimization",
    icon: Calculator,
    text: "Balanced cuts share reducible hours proportionally. SciPy can instead minimize hours lost. Both protect essentials and minimum usage.",
  },
  {
    title: "RAG Assistant",
    icon: Bot,
    text: "Knowledge-based answers using TF-IDF document retrieval.",
  },
];

const technologies = [
  "Python",
  "Pandas",
  "NumPy",
  "Matplotlib",
  "Seaborn",
  "Scikit-learn",
  "SciPy",
  "FastAPI",
  "React",
  "Vite",
  "Recharts",
  "LangChain",
  "FAISS",
  "TF-IDF",
  "GroqCloud",
  "Pytest",
  "Git",
  "GitHub",
];

function About() {
  return (
    <>
      <div className="about-grid">
        <section className="landscape">
          <div>
            <span className="eyebrow">INTRODUCTION TO DATA SCIENCE</span>
            <h2>
              About <em>UnitGuard PK</em>
            </h2>
            <p>Intelligent Electricity Consumption and Budget Optimization System.</p>
          </div>
        </section>

        <section className="card">
          <h3 className="display">How many units can I use today?</h3>
          <p>
            UnitGuard PK is an academic data science project designed to help Pakistani households
            understand their electricity consumption and manage unit targets.
          </p>
          <p>
            It combines mathematical calculations, machine learning, appliance optimization and
            knowledge-based AI in a single electricity management application.
          </p>
        </section>
      </div>
      <div className="features">
        {features.map(({ title, icon: Icon, text }) => (
          <section className="card feature-card" key={title}>
            <div className="stat-icon">
              <Icon size={23} />
            </div>
            <h3>{title}</h3>
            <p>{text}</p>
          </section>
        ))}
      </div>

      <section className="card">
        <h3>Technology Stack</h3>
        <div className="technology-list">
          {technologies.map((name) => (
            <span key={name}>{name}</span>
          ))}
        </div>
      </section>

      <section className="card">
        <h3>Project Team</h3>

        <div className="form-grid">
          <div className="team-card">
            <Users size={25} />
            <h4>Teammate A</h4>
            <strong>Data Science and Machine Learning</strong>
            <p>
              Data preprocessing, EDA, model training, evaluation, prediction APIs and RAG
              development.
            </p>
          </div>

          <div className="team-card">
            <Users size={25} />
            <h4>Teammate B</h4>
            <strong>Application and Optimization</strong>
            <p>
              Appliance references, budget assessment, constrained optimization, API integration and
              frontend development.
            </p>
          </div>
        </div>

        <p className="description">
          Both teammates contribute to testing, documentation, integration and deployment.
        </p>
      </section>

      <div className="about-grid">
        <section className="card">
          <h3>Data Sources</h3>

          <p>
            <a
              href="https://lei.lums.edu.pk/datasets/residential-energy-and-weather-data-pakistan.html"
              target="_blank"
              rel="noreferrer"
            >
              LUMS Residential Energy and Weather Data – Pakistan
            </a>
          </p>

          <p>
            <a
              href="https://ke.com.pk/energy-conservation/energy-consumption-calculator/"
              target="_blank"
              rel="noreferrer"
            >
              K-Electric Energy Consumption Calculator
            </a>
          </p>

          <p className="description">
            The project uses attributed appliance reference values. Redistribution permission has
            not been independently confirmed.
          </p>
        </section>

        <section className="card">
          <h3>Project Limitations</h3>
          <ul>
            <li>Consumption forecasts are estimates.</li>
            <li>Reference wattages may differ from actual power usage.</li>
            <li>ML models do not consistently outperform their baselines.</li>
            <li>Research findings represent the analyzed household sample.</li>
            <li>AI-generated answers may contain inaccuracies.</li>
          </ul>

          <a
            className="github-link"
            href="https://github.com/farhan162007/UnitGuard-PK"
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={19} /> Explore the GitHub Repository
          </a>
        </section>
      </div>
    </>
  );
}

export default About;
