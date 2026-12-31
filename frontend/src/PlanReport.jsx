import {
  BarChart, Bar, XAxis, YAxis,
  Tooltip, ResponsiveContainer, Cell
} from "recharts";

function PlanReport({ plan }) {
  const budget = plan.budget_assessment;

  if (!plan.plan_required) {
    return (
      <div className="plan-report">
        <h3>Optimization Report</h3>
        <p>No optimization plan is required.</p>
      </div>
    );
  }

  const chartData = [
    {
      name: "Original",
      units: plan.planning_projected_units,
      color: "#dc6a6a"
    },
    {
      name: "Target",
      units: budget.target_units,
      color: "#94a3b8"
    },
    {
      name: "Optimized",
      units: plan.revised_final_units,
      color: "#16805b"
    }
  ];

  function format(value) {
    return value.toFixed(2);
  }

  return (
    <div className="plan-report">
      <h3>Optimization Report</h3>

      <p>
        <strong>Strategy: </strong>
        {plan.strategy === "balanced"
          ? "Balanced Reduction"
          : "Minimum Hours Reduction"}
      </p>

      <p className={`signal ${plan.target_met ? "green" : "red"}`}>
        {plan.target_met
          ? "Target achievable under this plan."
          : "Target cannot be achieved with these constraints."}
      </p>

      <div className="form-grid">
        <div className="metric">
          Original Projection
          <strong>
            {format(plan.planning_projected_units)} kWh
          </strong>
        </div>

        <div className="metric">
          Revised Projection
          <strong>
            {format(plan.revised_final_units)} kWh
          </strong>
        </div>

        <div className="metric">
          Daily Savings
          <strong>
            {format(plan.total_daily_savings)} kWh
          </strong>
        </div>

        <div className="metric">
          Total Remaining Savings
          <strong>
            {format(plan.total_remaining_savings)} kWh
          </strong>
        </div>
      </div>

      <p>
        Remaining excess:
        {" "}
        {format(plan.final_excess_units)} kWh
      </p>

      <h4>Consumption Comparison (kWh)</h4>

      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData}>
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="units" name="Consumption (kWh)">
            {chartData.map(item => (
              <Cell key={item.name} fill={item.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      <h4>Appliance Recommendations</h4>

      {plan.appliances.map((item, index) => (
        <div className="appliance-row" key={index}>
          <div>
            <strong>{item.appliance_name}</strong>

            <p>
              {item.essential
                ? "Essential - Protected"
                : "Flexible Appliance"}
            </p>

            <p>
              Daily savings:
              {" "}
              {format(item.daily_savings)} kWh
            </p>
          </div>

          <strong>
            {format(item.original_hours)}
            {" → "}
            {format(item.recommended_hours)} h
          </strong>
        </div>
      ))}

      <p>{plan.message}</p>

      <p className="description">
        Estimates assume constant appliance power.
        Actual electricity consumption may vary.
      </p>
    </div>
  );
}

export default PlanReport;