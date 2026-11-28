import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { taskRepository } from "../repositories/taskRepository";
import type { Task } from "../types/task";
import { priorityLabels } from "../types/task";
import { useAuth } from "../context/authContext";
import { errorMessage } from "../api/httpClient";
import { TaskFormDialog } from "../components/TaskFormDialog";
import "./TaskDetailsPage.scss";
export function TaskDetailsPage() {
  const { taskId = "" } = useParams();
  return <Details key={taskId} taskId={taskId} />;
}
function Details({ taskId }: { taskId: string }) {
  const [task, setTask] = useState<Task | null>(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    const c = new AbortController();
    taskRepository
      .getById(taskId, c.signal)
      .then((t) => {
        if (!c.signal.aborted) setTask(t);
      })
      .catch((e) => {
        if (!c.signal.aborted) setError(errorMessage(e));
      });
    return () => c.abort();
  }, [taskId, retry]);
  function allowed() {
    if (auth.isAuthenticated) return true;
    navigate("/login", {
      state: { from: location.pathname + location.search },
    });
    return false;
  }
  async function remove() {
    if (!allowed()) return;
    setBusy(true);
    try {
      await taskRepository.delete(taskId);
      navigate("/tasks");
    } catch (e) {
      setNotice(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  async function toggle() {
    if (!task || !allowed()) return;
    setBusy(true);
    try {
      setTask(
        await taskRepository.update({ ...task, completed: !task.completed }),
      );
      setNotice("Стан оновлено.");
    } catch (e) {
      setNotice(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="task-details-page">
      <Link to="/tasks">← До завдань</Link>
      {error ? (
        <div role="alert">
          {error}
          <button
            onClick={() => {
              setError("");
              setRetry((n) => n + 1);
            }}
          >
            Повторити
          </button>
        </div>
      ) : !task ? (
        <p role="status">Завантаження деталей…</p>
      ) : (
        <>
          <h1>{task.title}</h1>
          <p>Опис: {task.description || "Не задано"}</p>
          <p>Категорія: {task.category}</p>
          <p>Пріоритет: {priorityLabels[task.priority]}</p>
          <p>Стан: {task.completed ? "Виконано" : "Не виконано"}</p>
          <p>Автор: {task.createdBy ?? "API не надає ці дані"}</p>
          <p>
            Дата створення:{" "}
            {task.createdAt
              ? new Date(task.createdAt).toLocaleString("uk-UA")
              : "API не надає ці дані"}
          </p>
          <div className="task-details-page__actions">
            <button
              disabled={busy}
              onClick={() => {
                if (allowed()) setOpen(true);
              }}
            >
              Редагувати
            </button>
            <button disabled={busy} onClick={() => void toggle()}>
              Змінити стан
            </button>
            <button
              disabled={busy}
              onClick={() => {
                if (allowed()) setConfirm(true);
              }}
            >
              Видалити
            </button>
          </div>
          {confirm && auth.isAuthenticated && (
            <div role="group" aria-label="Підтвердження видалення">
              <p>Видалити це завдання?</p>
              <button disabled={busy} onClick={() => void remove()}>
                Підтвердити видалення
              </button>
              <button disabled={busy} onClick={() => setConfirm(false)}>
                Скасувати
              </button>
            </div>
          )}
          {auth.isAuthenticated && (
            <TaskFormDialog
              open={open}
              mode="edit"
              task={task}
              onClose={() => setOpen(false)}
              onSubmit={async (draft) => {
                if (!auth.isAuthenticated)
                  throw new Error("Увійдіть для редагування");
                setTask(await taskRepository.update({ ...task, ...draft }));
                setNotice("Зміни збережено.");
              }}
            />
          )}
          <p role="status">{busy ? "Виконується операція…" : notice}</p>
        </>
      )}
    </section>
  );
}
