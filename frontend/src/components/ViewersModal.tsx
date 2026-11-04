import { useEffect, useState } from "react";
import { api, Row } from "../api";

/** Shows who watched a content and lets you register a new "watched" record. */
export default function ViewersModal({ content, onClose }: { content: Row; onClose: () => void }) {
  const [viewers, setViewers] = useState<Row[]>([]);
  const [users, setUsers] = useState<Row[]>([]);
  const [userId, setUserId] = useState("");
  const [error, setError] = useState("");

  const load = () =>
    api.get(`/contents/${content.id}/viewers`).then(setViewers).catch((e) => setError(e.message));

  useEffect(() => {
    load();
    api.list("users").then(setUsers).catch((e) => setError(e.message));
  }, []);

  const add = async () => {
    if (!userId) return;
    setError("");
    try {
      await api.post(`/contents/${content.id}/views`, { user_id: Number(userId) });
      setUserId("");
      load();
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>Who watched: {content.title} (ID {content.id})</h3>
        {error && <p className="error">{error}</p>}
        <table>
          <thead><tr><th>User</th><th>Email</th><th>Watched at</th></tr></thead>
          <tbody>
            {viewers.map((v) => (
              <tr key={v.id}><td>{v.name}</td><td>{v.email}</td><td>{new Date(v.watched_at).toLocaleString()}</td></tr>
            ))}
            {viewers.length === 0 && <tr><td colSpan={3} className="muted">Nobody yet</td></tr>}
          </tbody>
        </table>
        <div className="row">
          <select value={userId} onChange={(e) => setUserId(e.target.value)}>
            <option value="">Mark as watched by…</option>
            {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
          <button onClick={add}>Add</button>
          <button className="secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
