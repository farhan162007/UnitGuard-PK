import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

function PlanReport({ plan }) {
  const budget = plan.budget_assessment;

  if (!plan.plan_required) {
    return (
      <div className="plan-report" role="status">
        <h3>Optimization Report</h3>
        <p>No optimization plan is required.</p>
      </div>
    );
  }

  const chartData = [
    {
      name: "Original",
      units: plan.planning_projected_units,
      color: "#9c9ca1",
    },
    {
      name: "Target",
      units: budget.target_units,
      color: "#efd3d3",
    },
    {
      name: "Optimized",
      units: plan.revised_final_units,
      color: "#bf252a",
    },
  ];

  function format(value) {
    return value.toFixed(2);
  }

  return (
    <div className="plan-report" role="status">
      <h3>Optimization Report</h3>

      <p>
        <strong>Strategy: </strong>
        {plan.strategy === "balanced" ? "Balanced Reduction" : "Minimum Hours Reduction"}
      </p>

      <p className={`signal ${plan.target_met ? "green" : "red"}`}>
        {plan.target_met
          ? "Target achievable under this plan."
          : "Target cannot be achieved with these constraints."}
      </p>

      <div className="form-grid">
        <div className="metric">
          Planning projection
          <strong>{format(plan.planning_projected_units)} kWh</strong>
        </div>

        <div className="metric">
          Revised Projection
          <strong>{format(plan.revised_final_units)} kWh</strong>
        </div>

        <div className="metric">
          Daily Savings
          <strong>{format(plan.total_daily_savings)} kWh</strong>
        </div>

        <div className="metric">
          Total Remaining Savings
          <strong>{format(plan.total_remaining_savings)} kWh</strong>
        </div>
      </div>

      <p>Remaining excess: {format(plan.final_excess_units)} kWh</p>

      <p>
        Revised daily use · {format(plan.revised_daily_units)} kWh. Protected use includes{" "}
        {format(plan.unaccounted_daily_units)} kWh/day outside your list.
      </p>
      {plan.selection_exceeds_average && (
        <p className="insight-note">
          Your appliances exceed your past average, so this plan starts from their higher estimate.
        </p>
      )}
      <h4>Consumption Comparison (kWh)</h4>

      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={chartData}>
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Bar isAnimationActive={false} dataKey="units" name="Consumption (kWh)">
            {chartData.map((item) => (
              <Cell key={item.name} fill={item.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      <h4>Appliance recommendations</h4>
      <small>Original → recommended hours per day. The bar shows the share kept.</small>

      {plan.appliances.map((item, index) => (
        <div className="appliance-row" key={index}>
          <div>
            <strong>
              {item.appliance_name} × {item.quantity}
            </strong>
            <p>
              {item.power_watts} W each · {format(item.daily_units)} kWh/day before reductions
            </p>
            <div className="mini-bar">
              <div
                style={{
                  width:
                    (item.original_hours
                      ? (100 * item.recommended_hours) / item.original_hours
                      : 0) + "%",
                }}
              />
            </div>

            <p>{item.essential ? "Essential - Protected" : "Flexible Appliance"}</p>

            <p>Daily savings: {format(item.daily_savings)} kWh</p>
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
        Estimates assume constant appliance power. Actual electricity consumption may vary.
      </p>
    </div>
  );
}

export default PlanReport;
