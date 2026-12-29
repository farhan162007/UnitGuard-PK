
import { useState } from "react";
import {
  Zap, LayoutDashboard, ChartNoAxesCombined,
  FlaskConical, Bot, Info, Leaf
} from "lucide-react";

import Dashboard from "./Dashboard";
import EnergyInsights from "./EnergyInsights";
import MLLab from "./MLLab";
import AIAssistant from "./AIAssistant";
import About from "./About";
import "./App.css";

const pages = [
  { name: "Dashboard", icon: LayoutDashboard, component: Dashboard },
  { name: "Energy Insights", icon: ChartNoAxesCombined, component: EnergyInsights },
  { name: "ML Lab", icon: FlaskConical, component: MLLab },
  { name: "AI Assistant", icon: Bot, component: AIAssistant },
  { name: "About", icon: Info, component: About }
];

function App() {
  const [page, setPage] = useState("Dashboard");
  const [visited, setVisited] = useState(["Dashboard"]);

  function openPage(name) {
    setPage(name);

    if (!visited.includes(name)) {
      setVisited(old => [...old, name]);
    }
  }

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <div className="brand">
            <div className="brand-icon"><Zap size={25} /></div>

            <div>
              <h1>UnitGuard PK</h1>
              <p>Intelligent Energy Management</p>
            </div>
          </div>

          <div className="header-tag">
            <Leaf size={17} /> Smarter Energy
          </div>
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
      </header>

      <main>
        {pages.map(({ name, component: Component }) => (
          visited.includes(name) && (
            <div key={name} hidden={page !== name}>
              <Component />
            </div>
          )
        ))}
      </main>

      <footer>
        <strong>UnitGuard PK</strong>
        <p>Data-driven electricity management for Pakistani households.</p>
        <a
          href="https://github.com/farhan162007/UnitGuard-PK"
          target="_blank"
          rel="noreferrer"
        >
          View GitHub Repository
        </a>
      </footer>
    </>
  );
}

export default App;
