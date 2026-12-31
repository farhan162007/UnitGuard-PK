import { useState } from "react";
export default function ApplianceEditor({ appliances, item, onSave, cancel }) {
  const [category, setCategory] = useState(item?.category ?? "");
  const [id, setId] = useState(item?.appliance_id ?? "");
  const [hours, setHours] = useState(item?.hours ?? "");
  const [quantity, setQuantity] = useState(item?.quantity ?? 1);
  const [watts, setWatts] = useState(item?.custom_watts ?? "");
  const [minimum, setMinimum] = useState(item?.min_hours ?? 0);
  const [essential, setEssential] = useState(item?.essential ?? false);
  const [message, setMessage] = useState("");
  const categories = [...new Set(appliances.map((a) => a.category))].sort();
  const filtered = appliances.filter((a) => a.category === category);
  const reference = filtered.find((a) => a.appliance_id === id);
  function save(event) {
    event.preventDefault();
    if (!reference) return setMessage("Select a specification.");
    if (!essential && Number(minimum) > Number(hours))
      return setMessage("Minimum hours cannot exceed current hours.");
    const custom_watts = watts === "" ? null : Number(watts);
    const power_watts = custom_watts ?? reference.power_watts;
    const error = onSave({
      ...reference,
      custom_watts,
      power_watts,
      quantity: Number(quantity),
      hours: Number(hours),
      planned: Number(hours),
      min_hours: Math.min(Number(hours), Number(minimum)),
      essential,
    });
    if (error) setMessage(error);
  }
  return (
    <form
      className="editor"
      onSubmit={save}
      onKeyDown={(e) => {
        if (e.key === "Escape") cancel();
      }}
    >
      <div className="form-grid">
        <label>
          Category
          <select
            autoFocus
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setId("");
            }}
            required
          >
            <option value="">Select category</option>
            {categories.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>

        <label>
          Appliance · specification · technology
          <select value={id} onChange={(e) => setId(e.target.value)} required>
            <option value="">Select appliance</option>
            {filtered.map((item) => (
              <option key={item.appliance_id} value={item.appliance_id}>
                {item.appliance_name} · {item.specification} · {item.technology} ({item.power_watts}{" "}
                W)
              </option>
            ))}
          </select>
          {reference && (
            <small>
              {reference.appliance_name} · {reference.specification} · {reference.technology} ·{" "}
              {reference.power_watts} W reference
            </small>
          )}
        </label>

        <label>
          Daily Usage Hours
          <input
            type="number"
            min="0"
            max="24"
            step="any"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            required
          />
        </label>

        <label>
          Quantity
          <input
            type="number"
            min="1"
            step="1"
            max={Number.MAX_SAFE_INTEGER}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            required
          />
        </label>

        <label>
          Custom power (W each, optional)
          <input
            type="number"
            min="0.01"
            step="any"
            placeholder={reference ? reference.power_watts + " W reference" : ""}
            value={watts}
            onChange={(e) => setWatts(e.target.value)}
          />
        </label>

        <label>
          Minimum Usage Hours
          <input
            type="number"
            min="0"
            max="24"
            step="any"
            value={minimum}
            onChange={(e) => setMinimum(e.target.value)}
            disabled={essential}
            required
          />
        </label>
      </div>

      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={essential}
          onChange={(e) => setEssential(e.target.checked)}
        />
        Essential appliance
      </label>

      <button type="submit">{!item ? "Add appliance" : "Save changes"}</button>
      <button type="button" className="quiet" onClick={cancel}>
        Cancel
      </button>
      {message && (
        <p role="alert" className="error">
          {message}
        </p>
      )}
    </form>
  );
}
