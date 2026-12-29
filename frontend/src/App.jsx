
import "./App.css";

function App() {
  return (
    <>
      <header>
        <h1>⚡ UnitGuard PK</h1>
        <p>Intelligent Electricity Management</p>
      </header>

      <main>
        <h2>Electricity Dashboard</h2>

        <p className="description">
          Monitor your electricity consumption and stay
          within your monthly target.
        </p>

        <section className="card">
          <h3>Budget Assessment</h3>
          <p>Enter your electricity consumption details.</p>
        </section>

        <section className="card">
          <h3>Consumption Forecast</h3>
          <p>Your predicted consumption will appear here.</p>
        </section>

        <section className="card">
          <h3>Smart Usage Plan</h3>
          <p>Get recommendations to reduce electricity usage.</p>
        </section>
      </main>

      <footer>
        UnitGuard PK | Electricity Management System
      </footer>
    </>
  );
}

export default App;
