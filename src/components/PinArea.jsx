import { useEffect, useState } from "react";

// Looks up the area names, district and state for a PIN code (India Post data, api.postalpincode.in).
export default function PinArea({ pin, value, onChange, onFound }) {
  const [result, setResult] = useState({ pin: "", list: [], error: "" });
  const valid = /^\d{6}$/.test(pin || "");
  useEffect(() => {
    if (!valid) return;
    const controller = new AbortController();
    fetch(`https://api.postalpincode.in/pincode/${pin}`, {
      signal: controller.signal,
    })
      .then((r) => r.json())
      .then(([data]) => {
        const offices = data.PostOffice || [];
        if (!offices.length)
          return setResult({
            pin,
            list: [],
            error: "No area found for this PIN. Type it yourself.",
          });
        setResult({
          pin,
          list: [...new Set(offices.map((o) => o.Name))],
          error: "",
        });
        onFound(offices[0].District, offices[0].State);
      })
      .catch((e) => {
        if (e.name !== "AbortError")
          setResult({
            pin,
            list: [],
            error: "PIN lookup failed. Type the area, district and state.",
          });
      });
    return () => controller.abort();
  }, [pin]);

  const done = result.pin === pin;
  if (done && result.error)
    return (
      <>
        <input
          className="input"
          placeholder="Area name"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
        />
        <span className="block text-slate-500">{result.error}</span>
      </>
    );
  return (
    <select
      className="input"
      value={value || ""}
      disabled={!valid || !done}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">
        {!valid
          ? "Enter PIN code first"
          : done
            ? "Select area"
            : "Loading areas…"}
      </option>
      {(done ? result.list : []).map((a) => (
        <option key={a}>{a}</option>
      ))}
    </select>
  );
}
