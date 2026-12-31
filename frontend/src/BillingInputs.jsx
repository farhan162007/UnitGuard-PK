import { example } from "./billing";
export default function BillingInputs({ values, onChange }) {
  return (
    <div className="billing-fields">
      {[
        ["target_units", "Cycle target", "kWh", 0.01],
        ["consumed_units", "Used so far", "kWh", 0],
        ["days_passed", "Full days passed", "days", 0],
        ["billing_days", "Cycle length", "days", 1],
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
            <span>{unit}</span>
          </span>
        </label>
      ))}
    </div>
  );
}
