export type Priority = "low" | "medium" | "high";
export type TaskFilter = "all" | "active" | "completed";
export interface Task {
  id: string;
  // Client-owned metadata: DummyJSON todos do not provide these fields.
  createdBy?: string | null;
  createdAt?: string | null;
  title: string;
  description: string;
  completed: boolean;
  priority: Priority;
  category: string;
}
export type TaskDraft = Omit<
  Task,
  "id" | "completed" | "createdBy" | "createdAt"
>;
export const priorityLabels: Record<Priority, string> = {
  low: "Низький",
  medium: "Середній",
  high: "Високий",
};
