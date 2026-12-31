import { example } from "./billing";
export default function BillingInputs({ values, onChange }) {
  return (
    <div className="billing-fields">
      {[
        ["consumed_units", "Used units (kWh)", "kWh", 0],
        ["days_passed", "Days passed", "days", 0],
        ["billing_days", "Billing days", "days", 1],
        ["target_units", "Target (kWh)", "kWh", 0.01],
      ].map(([key, label, unit, min]) => (
        <label key={key}>
          {label}
          <span className="unit-input">
            <input
              type="number"
              required
              min={min}
              step={unit === "days" ? 1 : "any"}
              placeholder={example[key]}
              value={values[key]}
              onChange={(e) => onChange({ ...values, [key]: e.target.value })}
            />
          </span>
        </label>
      ))}
    </div>
  );
}
