import { lazy, Suspense, useEffect, useState } from "react";
import {
  Sun,
  Moon,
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
import "./theme.css";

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

  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || "night");
  const logo = `/unitguard-${theme}.png`;
  const nextTheme = theme === "night" ? "day" : "night";
  const toggleLabel = `Switch to ${nextTheme} mode`;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('link[rel="icon"]').href = logo;
    document.querySelector('meta[name="theme-color"]').content =
      theme === "day" ? "#f6f7f9" : "#101113";
  }, [theme, logo]);

  function toggleTheme() {
    setTheme(nextTheme);
    try {
      localStorage.setItem("unitguard.theme", nextTheme);
    } catch {
      // The switch still works for this visit without persistent storage.
    }
  }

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
          <img src={logo} alt="" width="42" height="42" />

          <div>
            <h1>UnitGuard-PK</h1>
            <small>Energy optimization</small>
          </div>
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
        Electricity budget assistant
        <button
          className="quiet theme-toggle"
          type="button"
          aria-label={toggleLabel}
          title={toggleLabel}
          onClick={toggleTheme}
        >
          {theme === "night" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <small>
          {page === "Energy Insights"
            ? "LUMS sample"
            : page === "Dashboard" || page === "Appliance Planner"
              ? "Your readings"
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
                    {...{ result, setResult }}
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
