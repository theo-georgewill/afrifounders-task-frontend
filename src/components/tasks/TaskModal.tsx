import { useState, useEffect } from "react";
import Button from "../ui/button/Button";

export type TaskStatus = "pending" | "in-progress" | "completed";

export type Task = {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
};

export type TaskInput = {
  title: string;
  description: string;
  status: TaskStatus;
};

type TaskModalProps = {
  isOpen: boolean;
  onClose: () => void;
  task?: Task; // if provided, editing/viewing
  onSave?: (task: TaskInput) => void; // only for create/edit
  readOnly?: boolean; // view-only mode
};

export default function TaskModal({ isOpen, onClose, task, onSave, readOnly }: TaskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<TaskStatus>("pending");

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setStatus(task.status);
    } else {
      setTitle("");
      setDescription("");
      setStatus("pending");
    }
  }, [task]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSave) onSave({ title, description, status });
    setTitle("");
    setDescription("");
    setStatus("pending");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg w-full max-w-md p-6">
        <h2 className="text-lg font-semibold mb-4">
          {readOnly ? "View Task" : task ? "Edit Task" : "Create Task"}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-1">Title</label>
            <input
              className="w-full border rounded px-3 py-2 dark:bg-gray-800 dark:text-white"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              disabled={readOnly}
            />
          </div>

          <div>
            <label className="block mb-1">Description</label>
            <textarea
              className="w-full border rounded px-3 py-2 dark:bg-gray-800 dark:text-white"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              disabled={readOnly}
            />
          </div>

          <div>
            <label className="block mb-1">Status</label>
            <select
              className="w-full border rounded px-3 py-2 dark:bg-gray-800 dark:text-white"
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              disabled={readOnly}
            >
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" type="button" onClick={onClose}>
              Close
            </Button>
            {!readOnly && (
              <Button variant="primary" type="submit">
                {task ? "Update" : "Create"}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
