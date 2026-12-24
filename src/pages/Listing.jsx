import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useData } from "../context/DataContext";
import Badge from "../components/Badge";
import { inr } from "../utils";
const config = {
  clients: {
    title: "Clients",
    next: "Verified",
    action: "Verify",
    from: "Pending Verification",
    cols: [
      ["id", "Client ID"],
      ["name", "Name"],
      ["mobile", "Mobile"],
      ["loanType", "Loan type"],
      ["amount", "Amount"],
      ["assigned", "Assigned to"],
      ["date", "Registered"],
    ],
  },
  employees: {
    title: "Employees",
    next: "Active",
    action: "Approve",
    from: "Submitted",
    cols: [
      ["id", "Employee ID"],
      ["name", "Name"],
      ["mobile", "Contact"],
      ["designation", "Role"],
      ["branch", "Branch"],
      ["area", "Area"],
      ["date", "Added"],
    ],
  },
};
export default function Listing({ kind }) {
  const data = useData(),
    c = config[kind];
  const [params, setParams] = useSearchParams(),
    q = params.get("q") || "";
  const setQ = (x) => setParams(x ? { q: x } : {}, { replace: true });
  const [status, setStatus] = useState(""),
    [page, setPage] = useState(0),
    [sort, setSort] = useState(["date", -1]);
  const rows = data[kind]
    .filter(
      (r) =>
        (!status || r.status === status) &&
        Object.values(r).join(" ").toLowerCase().includes(q.toLowerCase()),
    )
    .sort(
      (a, b) =>
        String(a[sort[0]]).localeCompare(String(b[sort[0]]), "en", {
          numeric: true,
        }) * sort[1],
    );
  const pages = Math.max(1, Math.ceil(rows.length / 8)),
    p = Math.min(page, pages - 1);
  return (
    <>
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold">{c.title}</h1>
        <Link className="btn" to={`/${kind}/new`}>
          Onboard new
        </Link>
      </div>
      <div className="flex flex-wrap gap-3">
        <input
          type="search"
          className="input max-w-xs"
          aria-label="Search"
          placeholder="Search name, ID or city"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(0);
          }}
        />
        <select
          className="input max-w-xs"
          aria-label="Status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(0);
          }}
        >
          <option value="">All statuses</option>
          {[...new Set(data[kind].map((r) => r.status))].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm text-left whitespace-nowrap">
          <thead>
            <tr>
              {c.cols.map(([k, l]) => (
                <th key={k} className="p-2">
                  <button
                    onClick={() => setSort([k, sort[0] === k ? -sort[1] : 1])}
                  >
                    {l}
                    {sort[0] === k && (sort[1] > 0 ? " ↑" : " ↓")}
                  </button>
                </th>
              ))}
              <th className="p-2">Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.slice(p * 8, p * 8 + 8).map((r) => (
              <tr key={r.id} className="border-t border-slate-100">
                {c.cols.map(([k]) => (
                  <td key={k} className="p-2">
                    {k === "amount" ? inr(r[k]) : r[k]}
                  </td>
                ))}
                <td className="p-2">
                  <Badge status={r.status} />
                </td>
                <td className="p-2">
                  {r.status === c.from && (
                    <button
                      className="text-teal-700 font-medium"
                      onClick={() =>
                        confirm(`${c.action} ${r.name}?`) &&
                        data.setStatus(kind, r.id, c.next)
                      }
                    >
                      {c.action}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && (
          <p className="p-6 text-center">
            No matches. Clear the search or status filter.
          </p>
        )}
      </div>
      <div className="flex gap-3 items-center">
        <button
          className="btn-quiet"
          disabled={!p}
          onClick={() => setPage(p - 1)}
        >
          Previous
        </button>
        Page {p + 1} of {pages}
        <button
          className="btn-quiet"
          disabled={p >= pages - 1}
          onClick={() => setPage(p + 1)}
        >
          Next
        </button>
      </div>
    </>
  );
}
