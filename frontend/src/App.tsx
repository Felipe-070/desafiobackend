import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import CrudPage from "./components/CrudPage";
import { entities } from "./entities";
import Reports from "./pages/Reports";

export default function App() {
  return (
    <>
      <header>
        <h1>Course Management</h1>
        <nav>
          {entities.map((e) => <NavLink key={e.resource} to={`/${e.resource}`}>{e.title}</NavLink>)}
          <NavLink to="/reports">Reports</NavLink>
          <a href="/docs" target="_blank" rel="noreferrer">API docs</a>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Navigate to="/courses" replace />} />
          {entities.map((e) => <Route key={e.resource} path={`/${e.resource}`} element={<CrudPage entity={e} />} />)}
          <Route path="/reports" element={<Reports />} />
        </Routes>
      </main>
    </>
  );
}
