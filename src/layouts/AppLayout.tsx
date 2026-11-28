import { NavLink, Outlet, useNavigate } from "react-router";
import { Header } from "../components/Header";
import { useAuth } from "../context/authContext";
import "./AppLayout.scss";
export function AppLayout() {
  const auth = useAuth();
  const navigate = useNavigate();
  return (
    <div className="app">
      <Header />
      <main className="app__main">
        <nav className="app-layout__nav" aria-label="Навігація">
          <NavLink to="/tasks">Завдання</NavLink>
          <NavLink to="/profile">Профіль</NavLink>
          {auth.isAuthenticated ? (
            <button
              onClick={() => {
                auth.logout();
                navigate("/tasks");
              }}
            >
              Вийти
            </button>
          ) : (
            <NavLink to="/login">Увійти</NavLink>
          )}
        </nav>
        <Outlet />
      </main>
    </div>
  );
}
