import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { taskSchema } from "../schemas/forms";
import type { TaskFormData } from "../schemas/forms";
import type { Task } from "../types/task";
import { errorMessage } from "../api/httpClient";
import "./TaskFormDialog.scss";
export function TaskFormDialog({
  open,
  mode,
  task,
  onClose,
  onSubmit,
}: {
  open: boolean;
  mode: "create" | "edit";
  task?: Task;
  onClose: () => void;
  onSubmit: (data: TaskFormData) => Promise<void>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "General",
      priority: "medium",
    },
  });
  useEffect(() => {
    if (open) {
      reset(
        task ?? {
          title: "",
          description: "",
          category: "General",
          priority: "medium",
        },
      );
      dialog.current?.showModal();
    } else dialog.current?.close();
  }, [open, task, reset]);
  async function submit(data: TaskFormData) {
    try {
      await onSubmit(data);
      onClose();
    } catch (e) {
      setError("root", { message: errorMessage(e) });
    }
  }
  return (
    <dialog
      className="task-dialog"
      ref={dialog}
      aria-labelledby="task-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!isSubmitting) onClose();
      }}
    >
      <h2 id="task-dialog-title">
        {mode === "create" ? "Нове завдання" : "Редагування завдання"}
      </h2>
      <form onSubmit={handleSubmit(submit)} noValidate>
        <fieldset disabled={isSubmitting}>
          {(["title", "description", "category", "priority"] as const).map(
            (field) => (
              <label key={field}>
                {
                  {
                    title: "Назва",
                    description: "Опис",
                    category: "Категорія",
                    priority: "Пріоритет",
                  }[field]
                }
                {field === "priority" ? (
                  <select {...register(field)}>
                    <option value="low">Низький</option>
                    <option value="medium">Середній</option>
                    <option value="high">Високий</option>
                  </select>
                ) : field === "description" ? (
                  <textarea {...register(field)} />
                ) : (
                  <input autoFocus={field === "title"} {...register(field)} />
                )}
                <span role="alert">{errors[field]?.message}</span>
              </label>
            ),
          )}
          {errors.root && <p role="alert">{errors.root.message}</p>}
          <div className="task-dialog__actions">
            <button type="button" onClick={onClose}>
              Скасувати
            </button>
            <button type="submit">
              {isSubmitting ? "Збереження…" : "Зберегти"}
            </button>
          </div>
        </fieldset>
      </form>
    </dialog>
  );
}
