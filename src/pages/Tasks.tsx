import { useState, useEffect } from "react";
import Button from "../components/ui/button/Button";
import TaskModal, { Task, TaskInput } from "../components/tasks/TaskModal";
import api from "../services/api";

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTask, setModalTask] = useState<Task | undefined>();
  const [modalReadOnly, setModalReadOnly] = useState(false);

  const perPage = 4;

  const fetchTasks = async (page = 1, status = "") => {
    setLoading(true);
    try {
      const query = new URLSearchParams({ page: page.toString(), per_page: perPage.toString() });
      if (status) query.append("status", status);

      const { data } = await api.get(`/api/tasks?${query.toString()}`);
      setTasks(data.data);
      setCurrentPage(data.current_page);
      setTotalPages(data.last_page);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks(currentPage, filterStatus);
  }, [currentPage, filterStatus]);

  // Create task
  const handleCreateTask = async (taskInput: TaskInput) => {
    try {
      const { data } = await api.post("/api/tasks", taskInput);
      setTasks([data, ...tasks]);
      setModalOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  // Update task
  const handleUpdateTask = async (taskInput: TaskInput) => {
    if (!modalTask) return;
    try {
      const { data } = await api.put(`/api/tasks/${modalTask.id}`, taskInput);
      setTasks(tasks.map((t) => (t.id === modalTask.id ? data : t)));
      setModalOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  // View task
  const handleViewTask = async (id: number) => {
    try {
      const { data } = await api.get(`/api/tasks/${id}`);
      setModalTask(data);
      setModalReadOnly(true);
      setModalOpen(true);
    } catch (err) {
      console.error(err);
    }
  };

  // Edit task
  const handleEditTask = async (task: Task) => {
    setModalTask(task);
    setModalReadOnly(false);
    setModalOpen(true);
  };

  return (
    <div className="p-6">
      {/* Filter + Create */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
        <div className="w-full md:w-1/3">
          <select
            className="w-full rounded-lg border px-4 py-2 dark:bg-gray-900 dark:text-white"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <Button
          variant="primary"
          onClick={() => {
            setModalTask(undefined);
            setModalReadOnly(false);
            setModalOpen(true);
          }}
        >
          Create Task
        </Button>
      </div>

      {/* Tasks Table */}
      <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-md shadow">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-900">
            <tr>
              <th className="px-6 py-3">Title</th>
              <th className="px-6 py-3">Description</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {loading ? (
              <tr>
                <td colSpan={4} className="text-center py-4">
                  Loading...
                </td>
              </tr>
            ) : tasks.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-4">
                  No tasks found.
                </td>
              </tr>
            ) : (
              tasks.map((task) => (
                <tr key={task.id}>
                  <td className="px-6 py-4 text-center">{task.title}</td>
                  <td className="px-6 py-4 text-center">{task.description}</td>
                  <td className="px-6 py-4 text-center">{task.status}</td>
                  <td className="px-6 py-4 flex justify-center gap-2">
                    <Button variant="outline" onClick={() => handleViewTask(task.id)}>
                      View
                    </Button>
                    <Button variant="primary" onClick={() => handleEditTask(task)}>
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={async () => {
                        await api.delete(`/api/tasks/${task.id}`);
                        setTasks(tasks.filter((t) => t.id !== task.id));
                      }}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between mt-4 gap-2">
        <Button disabled={currentPage <= 1} variant="outline" onClick={() => setCurrentPage((p) => p - 1)}>
          Previous
        </Button>
        <span className="px-3 py-2 border rounded-md dark:border-gray-700">
          Page {currentPage} of {totalPages}
        </span>
        <Button
          disabled={currentPage >= totalPages}
          variant="outline"
          onClick={() => setCurrentPage((p) => p + 1)}
        >
          Next
        </Button>
      </div>

      {/* Task Modal */}
      <TaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        task={modalTask}
        onSave={modalTask ? handleUpdateTask : handleCreateTask}
        readOnly={modalReadOnly}
      />
    </div>
  );
}
