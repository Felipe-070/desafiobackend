import { FormEvent, useEffect, useState } from "react";
import { api, Row } from "../api";
import { Entity } from "../entities";
import ViewersModal from "./ViewersModal";

export default function CrudPage({ entity }: { entity: Entity }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [lookups, setLookups] = useState<Record<string, Row[]>>({}); // resource -> rows (for foreign keys)
  const [form, setForm] = useState<Row>({});
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [viewing, setViewing] = useState<Row | null>(null);

  const load = async () => {
    try {
      setRows(await api.list(entity.resource));
      const rels = entity.fields.filter((f) => f.relation).map((f) => f.relation!.resource);
      const entries = await Promise.all([...new Set(rels)].map(async (r) => [r, await api.list(r)] as const));
      setLookups(Object.fromEntries(entries));
    } catch (e: any) {
      setError(e.message);
    }
  };

  useEffect(() => {
    setForm({});
    setEditingId(null);
    setError("");
    load();
  }, [entity.resource]);

  const labelOf = (field: Entity["fields"][number], value: unknown) => {
    if (!field.relation) return String(value ?? "");
    const item = lookups[field.relation.resource]?.find((r) => r.id === value);
    return item ? `${item[field.relation.labelKey]} (#${value})` : String(value ?? "");
  };

  const reset = () => { setForm({}); setEditingId(null); };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const body: Row = {};
    for (const f of entity.fields) {
      const v = form[f.name];
      if (f.type === "relation") body[f.name] = v ? Number(v) : undefined;
      else if (v === "" || v === undefined) body[f.name] = f.required ? v : null;
      else body[f.name] = v;
    }
    try {
      if (editingId) await api.update(entity.resource, editingId, body);
      else await api.create(entity.resource, body);
      reset();
      load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const edit = (row: Row) => { setEditingId(row.id); setForm({ ...row }); window.scrollTo({ top: 0, behavior: "smooth" }); };

  const remove = async (row: Row) => {
    if (!confirm(`Delete ${entity.title.slice(0, -1).toLowerCase()} #${row.id}?`)) return;
    setError("");
    try {
      await api.remove(entity.resource, row.id);
      load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <section>
      <h2>{entity.title}</h2>
      {error && <p className="error">{error}</p>}

      <form onSubmit={submit} className="card">
        <h3>{editingId ? `Editing #${editingId}` : "New record"}</h3>
        <div className="grid">
          {entity.fields.map((f) => (
            <label key={f.name}>
              {f.label}{f.required && " *"}
              {f.type === "textarea" ? (
                <textarea value={form[f.name] ?? ""} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} required={f.required} />
              ) : f.type === "select" ? (
                <select value={form[f.name] ?? ""} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} required={f.required}>
                  <option value="">Select…</option>
                  {f.options!.map((o) => <option key={o}>{o}</option>)}
                </select>
              ) : f.type === "relation" ? (
                <select value={form[f.name] ?? ""} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} required={f.required}>
                  <option value="">Select…</option>
                  {(lookups[f.relation!.resource] ?? []).map((r) => (
                    <option key={r.id} value={r.id}>{r[f.relation!.labelKey]} (#{r.id})</option>
                  ))}
                </select>
              ) : (
                <input type={f.type} value={form[f.name] ?? ""} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} required={f.required} />
              )}
            </label>
          ))}
        </div>
        <div className="row">
          <button type="submit">{editingId ? "Save" : "Create"}</button>
          {editingId && <button type="button" className="secondary" onClick={reset}>Cancel</button>}
        </div>
      </form>

      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              {entity.fields.map((f) => <th key={f.name}>{f.label}</th>)}
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td>
                {entity.fields.map((f) => (
                  <td key={f.name} className={f.type === "textarea" ? "clip" : ""}>{labelOf(f, r[f.name])}</td>
                ))}
                <td className="actions">
                  {entity.showViewers && <button className="secondary" onClick={() => setViewing(r)}>Viewers</button>}
                  <button className="secondary" onClick={() => edit(r)}>Edit</button>
                  <button className="danger" onClick={() => remove(r)}>Delete</button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={entity.fields.length + 2} className="muted">No records</td></tr>}
          </tbody>
        </table>
      </div>
      {viewing && <ViewersModal content={viewing} onClose={() => setViewing(null)} />}
    </section>
  );
}
