import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useData } from "../context/DataContext";
import {
  clientSteps,
  employeeSteps,
  educationFields,
  addressKeys,
} from "./steps";
import { mask } from "../utils";
import PinArea from "../components/PinArea";
const rules = {
  mobile: /^[6-9]\d{9}$/,
  altMobile: /^[6-9]\d{9}$/,
  emergency: /^[6-9]\d{9}$/,
  email: /^\S+@\S+\.\S+$/,
  username: /^\S+@\S+\.\S+$/,
  pan: /^[A-Z]{5}\d{4}[A-Z]$/i,
  aadhaar: /^\d{12}$/,
  pin: /^\d{6}$/,
  ifsc: /^[A-Z]{4}0[A-Z0-9]{6}$/i,
  account: /^\d{9,18}$/,
};
const secret = ["pan", "aadhaar", "account", "confirmAccount"];
const DRAFT = "employee-draft";
// Drafts never keep ID or bank numbers, or file names (files must be chosen again).
const loadDraft = () => {
  try {
    return JSON.parse(localStorage.getItem(DRAFT)) || {};
  } catch {
    return {};
  }
};
export default function Onboarding({ kind }) {
  const steps = kind === "clients" ? clientSteps : employeeSteps;
  const [i, setI] = useState(0),
    [v, setV] = useState(kind === "employees" ? loadDraft : {}),
    [err, setErr] = useState({});
  const { add } = useData(),
    go = useNavigate();
  const review = i === steps.length;
  const [urls, setUrls] = useState({}),
    [note, setNote] = useState("");
  const isFile = (k) =>
    [...steps.flatMap((s) => s[1]), ...educationFields].some(
      (x) => x[0] === k.split(".").pop() && x[2] === "file",
    );
  const visible = ([k]) =>
    !(k === "spouse" && v.marital !== "Yes") &&
    !(v.sameAddress && k.startsWith("permanent_"));
  const rows = v.education || [{}];
  const setRow = (n, k, x) =>
    set(
      "education",
      rows.map((r, m) => (m === n ? { ...r, [k]: x } : r)),
    );
  const saveDraft = () => {
    const clean = (o) =>
      Object.fromEntries(
        Object.entries(o).filter(([k]) => !secret.includes(k) && !isFile(k)),
      );
    try {
      localStorage.setItem(
        DRAFT,
        JSON.stringify({ ...clean(v), education: rows.map(clean) }),
      );
      setNote(
        "Draft saved. ID numbers, bank numbers and files are not stored.",
      );
    } catch {
      setNote("Could not save the draft in this browser.");
    }
  };
  const cancel = () => {
    if (confirm("Discard this form and its draft?")) {
      if (kind === "employees") localStorage.removeItem(DRAFT);
      go("/" + kind);
    }
  };
  const set = (k, x) => {
    setV((o) => {
      if (o[k] === x) return o;
      const next = { ...o, [k]: x };
      // Clear the choices that depend on the field being changed.
      if (k === "area") next.city = next.branch = "";
      if (k === "city") next.branch = "";
      if (kind === "employees" && k.endsWith("_pin"))
        ["locality", "district", "state"].forEach(
          (d) => (next[k.replace("pin", d)] = ""),
        );
      return next;
    });
    setErr((o) => ({ ...o, [k]: "" }));
  };
  const next = () => {
    const e = {};
    const check = (key, k, label, optional, x) => {
      if (!x) {
        if (!optional) e[key] = `Add ${label}`;
      } else if (rules[k] && !rules[k].test(x))
        e[key] = `Check the format of ${label}`;
    };
    steps[i][1].filter(visible).forEach(([k, label, type, optional]) => {
      if (type === "head") return;
      if (type === "repeat")
        rows.forEach((r, n) =>
          educationFields.forEach(([c, l]) =>
            check(`${n}.${c}`, c, l, false, r[c]),
          ),
        );
      else check(k, k.endsWith("_pin") ? "pin" : k, label, optional, v[k]);
    });
    if (v.confirmAccount && v.confirmAccount !== v.account)
      e.confirmAccount = "Account numbers do not match";
    setErr(e);
    if (!Object.keys(e).length) setI(i + 1);
  };
  const file = (key, f, put) => {
    if (!f) return;
    if (
      !["application/pdf", "image/jpeg", "image/png"].includes(f.type) ||
      f.size > 5e6
    ) {
      put("");
      return setErr((o) => ({
        ...o,
        [key]: "Choose a PDF, JPG or PNG under 5 MB",
      }));
    }
    put(f.name);
    setErr((o) => ({ ...o, [key]: "" }));
    setUrls((o) => ({ ...o, [key]: URL.createObjectURL(f) }));
  };
  const submit = () => {
    if (
      !confirm(
        kind === "employees"
          ? "Submit for HR approval?"
          : "Submit this registration?",
      )
    )
      return;
    const safe = { ...v };
    if (kind === "employees") {
      safe.education = rows;
      if (v.sameAddress)
        addressKeys.forEach(
          (k) => (safe["permanent_" + k] = v["present_" + k]),
        );
      if (v.marital !== "Yes") delete safe.spouse;
      delete safe.confirmAccount;
      localStorage.removeItem(DRAFT);
    }
    secret.forEach((k) => safe[k] && (safe[k] = mask(safe[k])));
    add(kind, {
      ...safe,
      assigned: "Unassigned",
      status: kind === "clients" ? "Pending Verification" : "Submitted",
    });
    go("/" + kind);
  };
  const input = ([k, l, type = "text", optional], key, value, put) => {
    if (type === "head")
      return (
        <h2 key={key} className="sm:col-span-2 font-semibold border-b pb-1">
          {l}
        </h2>
      );
    if (type === "check")
      return (
        <label key={key} className="sm:col-span-2 flex gap-2 text-sm">
          <input
            type="checkbox"
            checked={!!value}
            onChange={(e) => put(e.target.checked)}
          />
          {l}
        </label>
      );
    const options = typeof type === "function" ? type(v) : type;
    const prefix = key.split("_")[0];
    return (
      <label key={key} className="text-sm font-medium">
        {l}
        {optional ? " (optional)" : " *"}
        {type === "pinArea" ? (
          <PinArea
            pin={v[prefix + "_pin"]}
            value={value}
            onChange={put}
            onFound={(d, s) => {
              set(prefix + "_district", d);
              set(prefix + "_state", s);
            }}
          />
        ) : Array.isArray(options) ? (
          <select
            className="input"
            value={value || ""}
            onChange={(e) => put(e.target.value)}
          >
            <option value="">Select</option>
            {options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        ) : type === "file" ? (
          <span
            className="block border-2 border-dashed rounded-lg p-3"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              file(key, e.dataTransfer.files[0], put);
            }}
          >
            <input
              className="input"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => file(key, e.target.files[0], put)}
            />
            {value ? (
              <span className="text-teal-700">
                Selected: {value}{" "}
                {urls[key] && (
                  <a
                    className="underline"
                    href={urls[key]}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Preview
                  </a>
                )}
              </span>
            ) : (
              <span className="text-slate-500">or drop a file here</span>
            )}
          </span>
        ) : (
          <input
            className="input"
            type={type}
            placeholder={l}
            value={value || ""}
            onChange={(e) => put(e.target.value)}
          />
        )}
        {err[key] && (
          <span role="alert" className="block text-red-700">
            {err[key]}
          </span>
        )}
      </label>
    );
  };
  const show = (k, l, x, type) =>
    type === "head" ? (
      <h3 key={k} className="sm:col-span-2 font-medium">
        {l}
      </h3>
    ) : (
      <div key={k} className="break-words">
        <p className="text-sm text-slate-500">{l}</p>
        {secret.includes(k)
          ? mask(x)
          : type === "check"
            ? x
              ? "Yes"
              : "No"
            : x || "Not provided"}
      </div>
    );
  return (
    <div className="max-w-3xl space-y-5">
      <h1 className="text-2xl font-semibold">
        {kind === "clients" ? "Client" : "Employee"} onboarding
      </h1>
      <ol className="flex flex-wrap gap-2 text-sm">
        {[...steps.map((s) => s[0]), "Review"].map((s, n) => (
          <li
            key={s}
            aria-current={n === i ? "step" : undefined}
            className={`flex-1 border-t-4 pt-1 ${n <= i ? "border-teal-600 font-medium" : "border-slate-200"}`}
          >
            {n + 1}. {s}
          </li>
        ))}
      </ol>
      {review ? (
        steps.map(([title, fields], n) => (
          <section key={title} className="card grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 flex justify-between">
              <h2 className="font-semibold">{title}</h2>
              <button className="btn-quiet" onClick={() => setI(n)}>
                Edit
              </button>
            </div>
            {fields
              .filter(visible)
              .map(([k, l, type]) =>
                type === "repeat"
                  ? rows.map((r, m) =>
                      educationFields.map(([c, cl]) =>
                        show(`${m}.${c}`, `${m + 1}. ${cl}`, r[c]),
                      ),
                    )
                  : show(k, l, v[k], type),
              )}
          </section>
        ))
      ) : (
        <div className="card grid sm:grid-cols-2 gap-4">
          {steps[i][1].filter(visible).map((x) =>
            x[2] === "repeat" ? (
              <div key="education" className="sm:col-span-2 space-y-4">
                {rows.map((r, n) => (
                  <fieldset
                    key={n}
                    className="grid sm:grid-cols-2 gap-4 border rounded-lg p-3"
                  >
                    {educationFields.map((c) =>
                      input(c, `${n}.${c[0]}`, r[c[0]], (val) =>
                        setRow(n, c[0], val),
                      ),
                    )}
                    {rows.length > 1 && (
                      <button
                        type="button"
                        className="btn-quiet"
                        onClick={() => {
                          set(
                            "education",
                            rows.filter((_, m) => m !== n),
                          );
                          setErr({});
                          setUrls((o) =>
                            Object.fromEntries(
                              Object.entries(o).filter(
                                ([k]) => !k.includes("."),
                              ),
                            ),
                          );
                        }}
                      >
                        Remove qualification
                      </button>
                    )}
                  </fieldset>
                ))}
                <button
                  type="button"
                  className="btn-quiet"
                  onClick={() => set("education", [...rows, {}])}
                >
                  Add qualification
                </button>
              </div>
            ) : (
              input(x, x[0], v[x[0]], (val) => set(x[0], val))
            ),
          )}
        </div>
      )}
      {note && (
        <p role="status" className="text-sm text-teal-700">
          {note}
        </p>
      )}
      <div className="flex flex-wrap gap-2 justify-between">
        <button className="btn-quiet" onClick={cancel}>
          Cancel
        </button>
        {kind === "employees" && (
          <button className="btn-quiet" onClick={saveDraft}>
            Save as draft
          </button>
        )}
        <button className="btn-quiet" disabled={!i} onClick={() => setI(i - 1)}>
          Previous
        </button>
        <button className="btn" onClick={review ? submit : next}>
          {review
            ? kind === "employees"
              ? "Submit for HR approval"
              : "Submit registration"
            : "Next"}
        </button>
      </div>
    </div>
  );
}
