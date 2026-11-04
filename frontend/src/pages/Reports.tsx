import { useEffect, useState } from "react";
import { api, Row } from "../api";

type Report = { key: string; title: string; question: string; path: (arg: string) => string; param?: string };

const reports: Report[] = [
  { key: "sql1", title: "SQL 01", question: "Which users have the most courses?", path: () => "/reports/users-most-courses" },
  { key: "sql2", title: "SQL 02", question: "Which course has the most contents?", path: () => "/reports/course-most-contents" },
  { key: "sql3", title: "SQL 03", question: "All courses with total modules and contents", path: () => "/reports/courses-summary" },
  { key: "sql4", title: "SQL 04", question: "All contents with their course name", path: () => "/reports/contents-with-course" },
  { key: "sql5", title: "SQL 05", question: "Which users watched the content with ID…", path: (id) => `/reports/content-viewers/${id}`, param: "2" },
];

export default function Reports() {
  const [active, setActive] = useState(reports[0]);
  const [arg, setArg] = useState("2");
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");
    api.get(active.path(arg)).then(setRows).catch((e) => { setRows([]); setError(e.message); });
  }, [active, arg]);

  const cols = rows[0] ? Object.keys(rows[0]) : [];

  return (
    <section>
      <h2>Reports</h2>
      <div className="tabs">
        {reports.map((r) => (
          <button key={r.key} className={r.key === active.key ? "" : "secondary"} onClick={() => setActive(r)}>{r.title}</button>
        ))}
      </div>
      <div className="card">
        <strong>{active.question}</strong>
        {active.param && (
          <input type="number" min={1} value={arg} onChange={(e) => setArg(e.target.value || "1")} style={{ width: 80, marginLeft: 8 }} />
        )}
      </div>
      {error && <p className="error">{error}</p>}
      <div className="tablewrap">
        <table>
          <thead><tr>{cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>{cols.map((c) => <td key={c}>{String(r[c] ?? "")}</td>)}</tr>
            ))}
            {rows.length === 0 && <tr><td className="muted">No results</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
