import { lazy, Suspense, useState } from "react";
import {
  Shield,
  Menu,
  X,
  Plug,
  BookOpen,
  ArrowUpRight,
  House,
  ChartNoAxesColumn,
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

const PlanMaker = lazy(() => import("./PlanMaker"));
const pages = [
  { name: "Dashboard", icon: House, component: Dashboard },
  { name: "Appliance Planner", icon: Plug, component: PlanMaker },
  { name: "Energy Insights", icon: ChartNoAxesColumn, component: EnergyInsights },
  { name: "ML Lab", icon: FlaskConical, component: MLLab },
  { name: "AI Assistant", icon: Bot, component: AIAssistant },
  { name: "About & Sources", icon: Info, component: About },
];

function App() {
  const [page, setPage] = useState("Dashboard");
  const [visited, setVisited] = useState(["Dashboard"]);

  const [menu, setMenu] = useState(false);
  const [result, setResult] = useState(null);
  const [demo, setDemo] = useState(true);
  function openPage(name) {
    setPage(name);
    setMenu(false);
    window.scrollTo(0, 0);

    if (!visited.includes(name)) {
      setVisited((old) => [...old, name]);
    }
  }

  return (
    <>
      <header
        className="site-header"
        onKeyDown={(e) => {
          if (e.key === "Escape") setMenu(false);
        }}
      >
        <div className="brand">
          <Shield size={23} fill="currentColor" />
          <h1>UnitGuard-PK</h1>
          <button
            className="quiet"
            aria-label="Toggle navigation"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
        <nav className={menu ? "navigation open" : "navigation"} aria-label="Main navigation">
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
      </header>
      <div className="topbar">
        Electricity budget assistant{" "}
        <small>
          {page === "Energy Insights"
            ? "LUMS sample"
            : page === "Dashboard" || page === "Appliance Planner"
              ? demo
                ? "Demo data (illustrative)"
                : "Your readings"
              : page}
        </small>
      </div>
      <main>
        {pages.map(
          ({ name, component: Component }) =>
            visited.includes(name) && (
              <div key={name} hidden={page !== name}>
                <Suspense fallback={<p role="status">Loading…</p>}>
                  <Component
                    {...{ result, setResult, demo, setDemo }}
                    openPage={openPage}
                    active={page === name}
                  />
                </Suspense>
              </div>
            ),
        )}
      </main>

      <footer>
        <strong>UnitGuard PK</strong>
        <p>Data-driven electricity management for Pakistani households.</p>
        <a href="https://github.com/farhan162007/UnitGuard-PK" target="_blank" rel="noreferrer">
          <BookOpen size={16} /> Project docs <ArrowUpRight size={14} />
        </a>
      </footer>
    </>
  );
}

export default App;
