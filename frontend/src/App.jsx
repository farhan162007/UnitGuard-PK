import { lazy, Suspense, useState } from "react";
import {
  Zap,
  BookOpen,
  ArrowUpRight,
  LayoutDashboard,
  ChartNoAxesCombined,
  FlaskConical,
  Bot,
  Info,
} from "lucide-react";

import Dashboard from "./Dashboard";
const EnergyInsights = lazy(() => import("./EnergyInsights"));
const MLLab = lazy(() => import("./MLLab"));
const AIAssistant = lazy(() => import("./AIAssistant"));
const About = lazy(() => import("./About"));
import "./App.css";

const pages = [
  { name: "Dashboard", icon: LayoutDashboard, component: Dashboard },
  { name: "Energy Insights", icon: ChartNoAxesCombined, component: EnergyInsights },
  { name: "ML Lab", icon: FlaskConical, component: MLLab },
  { name: "AI Assistant", icon: Bot, component: AIAssistant },
  { name: "About", icon: Info, component: About },
];

function App() {
  const [page, setPage] = useState("Dashboard");
  const [visited, setVisited] = useState(["Dashboard"]);

  function openPage(name) {
    setPage(name);
    window.scrollTo(0, 0);

    if (!visited.includes(name)) {
      setVisited((old) => [...old, name]);
    }
  }

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <div className="brand">
            <span className="mark">
              <Zap size={24} fill="currentColor" />
            </span>
            <h1>
              UnitGuard <span>PK</span>
            </h1>
          </div>
          <nav className="navigation" aria-label="Main navigation">
            {pages.map(({ name, icon: Icon }) => (
              <button
                key={name}
                type="button"
                className={page === name ? "nav-button active" : "nav-button"}
                aria-current={page === name ? "page" : undefined}
                onClick={() => openPage(name)}
              >
                <Icon size={18} /> {name}
              </button>
            ))}
          </nav>
          <a
            className="repo"
            href="https://github.com/farhan162007/UnitGuard-PK"
            target="_blank"
            rel="noreferrer"
          >
            <BookOpen size={17} />
            Project docs <ArrowUpRight size={14} />
          </a>
        </div>
      </header>

      <main>
        {pages.map(
          ({ name, component: Component }) =>
            visited.includes(name) && (
              <div key={name} hidden={page !== name}>
                <Suspense fallback={<p role="status">Loading…</p>}>
                  <Component openPage={openPage} active={page === name} />
                </Suspense>
              </div>
            ),
        )}
      </main>

      <footer>
        <strong>UnitGuard PK</strong>
        <p>Data-driven electricity management for Pakistani households.</p>
        <a href="https://github.com/farhan162007/UnitGuard-PK" target="_blank" rel="noreferrer">
          View GitHub Repository
        </a>
      </footer>
    </>
  );
}

export default App;
