import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { taskRepository } from "../repositories/taskRepository";
import type { Task } from "../types/task";
import { useAuth } from "../context/authContext";
import { errorMessage } from "../api/httpClient";
import { TaskFormDialog } from "../components/TaskFormDialog";
import { TaskStats } from "../components/TaskStats";
import { Toast } from "../components/Toast";
import "./TasksPage.scss";
export function TasksPage() {
  const [params, setParams] = useSearchParams();
  const rawPage = Number(params.get("page"));
  const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const status = params.get("status") ?? "all";
  const priority = params.get("priority") ?? "all";
  const [tasks, setTasks] = useState<Task[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    const c = new AbortController();
    taskRepository
      .getAll(page, c.signal)
      .then((r) => {
        if (!c.signal.aborted) {
          setTasks(r.tasks);
          setTotal(r.total);
          setLoading(false);
        }
      })
      .catch((e) => {
        if (!c.signal.aborted) {
          setError(errorMessage(e));
          setLoading(false);
        }
      });
    return () => c.abort();
  }, [page, retry]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 4000);
    return () => clearTimeout(timer);
  }, [notice]);
  function query(key: string, value: string) {
    const next = new URLSearchParams(params);
    next.set(key, value);
    if (key === "page") {
      setLoading(true);
      setError("");
    }
    setParams(next);
  }
  const visible = tasks.filter(
    (t) =>
      (status === "all" ||
        (status === "completed" ? t.completed : !t.completed)) &&
      (priority === "all" || t.priority === priority),
  );
  return (
    <section className="tasks-page">
      <div className="tasks-page__heading">
        <h1>Навчальні завдання</h1>
        <button
          onClick={() => {
            if (!auth.isAuthenticated) {
              navigate("/login", {
                state: { from: location.pathname + location.search },
              });
              return;
            }
            setOpen(true);
          }}
        >
          ＋ Створити завдання
        </button>
      </div>
      <p>
        DummyJSON імітує зміни. Фільтри й статистика стосуються поточної
        сторінки.
      </p>
      <div className="tasks-page__filters">
        <label>
          Стан
          <select
            value={status}
            onChange={(e) => query("status", e.target.value)}
          >
            <option value="all">Всі</option>
            <option value="active">Не виконані</option>
            <option value="completed">Виконані</option>
          </select>
        </label>
        <label>
          Пріоритет
          <select
            value={priority}
            onChange={(e) => query("priority", e.target.value)}
          >
            <option value="all">Всі</option>
            <option value="high">Високий</option>
            <option value="medium">Середній</option>
            <option value="low">Низький</option>
          </select>
        </label>
      </div>
      {loading ? (
        <p role="status">Завантаження…</p>
      ) : error ? (
        <div role="alert">
          {error}
          <button
            onClick={() => {
              setLoading(true);
              setError("");
              setRetry((n) => n + 1);
            }}
          >
            Спробувати ще
          </button>
        </div>
      ) : (
        <>
          <TaskStats tasks={tasks} />
          <ul className="tasks-page__list">
            {visible.map((t) => (
              <li key={t.id}>
                <Link to={`/tasks/${t.id}`}>{t.title}</Link>
                <p>
                  {t.category} · {t.priority} ·{" "}
                  {t.completed ? "Виконано" : "Не виконано"}
                </p>
              </li>
            ))}
          </ul>
          {!visible.length && <p>За цими фільтрами завдань немає.</p>}
        </>
      )}
      <nav className="tasks-page__pagination" aria-label="Пагінація">
        <button
          disabled={page <= 1}
          onClick={() => query("page", String(page - 1))}
        >
          Попередня
        </button>
        <span>
          Сторінка {page} / {Math.max(1, Math.ceil(total / 10))}
        </span>
        <button
          disabled={!loading && page * 10 >= total}
          onClick={() => query("page", String(page + 1))}
        >
          Наступна
        </button>
      </nav>
      {auth.isAuthenticated && (
        <TaskFormDialog
          open={open}
          mode="create"
          onClose={() => setOpen(false)}
          onSubmit={async (draft) => {
            if (!auth.isAuthenticated)
              throw new Error("Увійдіть для створення");
            const task = await taskRepository.create(
              draft,
              auth.user!.username,
            );
            setTasks((prev) => [task, ...prev]);
            setNotice("Завдання створено.");
          }}
        />
      )}
      <Toast message={notice} />
    </section>
  );
}
