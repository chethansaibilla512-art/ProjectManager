import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { projectService } from "../services/projectService";
import { taskService } from "../services/taskService";
import { noteService } from "../services/noteService";
import { getErrorMessage } from "../services/api";
import {
  Alert,
  EmptyState,
  Field,
  RoleBadge,
  Spinner,
  StatusBadge,
  btnDanger,
  btnPrimary,
  btnSecondary,
  inputClass,
} from "../components/ui";

const TABS = ["tasks", "members", "notes"];

export default function ProjectDetailPage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [tab, setTab] = useState("tasks");
  const [project, setProject] = useState(null);
  const [members, setMembers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [notes, setNotes] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [role, setRole] = useState("member");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  const [editProject, setEditProject] = useState({ name: "", description: "" });
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    assignedTo: "",
    status: "todo",
  });
  const [files, setFiles] = useState([]);
  const [memberForm, setMemberForm] = useState({ email: "", role: "member" });
  const [noteContent, setNoteContent] = useState("");
  const [subtaskTitle, setSubtaskTitle] = useState("");

  const isAdmin = role === "admin";
  const canManageTasks = role === "admin" || role === "project_admin";

  const flash = (msg, isError = false) => {
    if (isError) {
      setActionError(msg);
      setActionSuccess("");
    } else {
      setActionSuccess(msg);
      setActionError("");
    }
  };

  const loadCore = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [projectRes, membersRes, tasksRes, notesRes] = await Promise.all([
        projectService.getById(projectId),
        projectService.members(projectId),
        taskService.list(projectId),
        noteService.list(projectId),
      ]);
      setProject(projectRes.data.data);
      setMembers(membersRes.data.data || []);
      setTasks(tasksRes.data.data || []);
      setNotes(notesRes.data.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    loadCore();
  }, [loadCore]);

  useEffect(() => {
    if (project) {
      setEditProject({
        name: project.name || "",
        description: project.description || "",
      });
    }
  }, [project]);

  useEffect(() => {
    if (!user || !members.length) return;
    const mine = members.find(
      (m) => m.user?._id === user._id || m.user?.email === user.email,
    );
    if (mine?.role) setRole(mine.role);
  }, [user, members]);

  const saveProject = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await projectService.update(projectId, editProject);
      setProject(data.data);
      flash("Project updated");
    } catch (err) {
      flash(getErrorMessage(err), true);
    } finally {
      setBusy(false);
    }
  };

  const deleteProject = async () => {
    if (!window.confirm("Delete this project permanently?")) return;
    setBusy(true);
    try {
      await projectService.remove(projectId);
      navigate("/dashboard");
    } catch (err) {
      flash(getErrorMessage(err), true);
      setBusy(false);
    }
  };

  const createTask = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) {
      flash("Task title is required", true);
      return;
    }
    setBusy(true);
    try {
      await taskService.create(projectId, taskForm, files);
      setTaskForm({ title: "", description: "", assignedTo: "", status: "todo" });
      setFiles([]);
      const { data } = await taskService.list(projectId);
      setTasks(data.data || []);
      flash("Task created");
    } catch (err) {
      flash(getErrorMessage(err), true);
    } finally {
      setBusy(false);
    }
  };

  const openTask = async (taskId) => {
    setBusy(true);
    try {
      const { data } = await taskService.getById(projectId, taskId);
      setSelectedTask(data.data);
    } catch (err) {
      flash(getErrorMessage(err), true);
    } finally {
      setBusy(false);
    }
  };

  const updateTaskStatus = async (taskId, status) => {
    try {
      await taskService.update(projectId, taskId, { status });
      const { data } = await taskService.list(projectId);
      setTasks(data.data || []);
      if (selectedTask?._id === taskId) {
        setSelectedTask((t) => ({ ...t, status }));
      }
    } catch (err) {
      flash(getErrorMessage(err), true);
    }
  };

  const deleteTask = async (taskId) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await taskService.remove(projectId, taskId);
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
      if (selectedTask?._id === taskId) setSelectedTask(null);
      flash("Task deleted");
    } catch (err) {
      flash(getErrorMessage(err), true);
    }
  };

  const addSubtask = async (e) => {
    e.preventDefault();
    if (!subtaskTitle.trim() || !selectedTask) return;
    try {
      await taskService.createSubtask(projectId, selectedTask._id, {
        title: subtaskTitle,
      });
      setSubtaskTitle("");
      await openTask(selectedTask._id);
    } catch (err) {
      flash(getErrorMessage(err), true);
    }
  };

  const toggleSubtask = async (sub) => {
    try {
      await taskService.updateSubtask(projectId, sub._id, {
        isCompleted: !sub.isCompleted,
      });
      await openTask(selectedTask._id);
    } catch (err) {
      flash(getErrorMessage(err), true);
    }
  };

  const removeSubtask = async (subTaskId) => {
    try {
      await taskService.removeSubtask(projectId, subTaskId);
      await openTask(selectedTask._id);
    } catch (err) {
      flash(getErrorMessage(err), true);
    }
  };

  const addMember = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await projectService.addMember(projectId, memberForm);
      setMemberForm({ email: "", role: "member" });
      const { data } = await projectService.members(projectId);
      setMembers(data.data || []);
      flash("Member added");
    } catch (err) {
      flash(getErrorMessage(err), true);
    } finally {
      setBusy(false);
    }
  };

  const changeRole = async (userId, newRole) => {
    try {
      await projectService.updateMemberRole(projectId, userId, { newRole });
      const { data } = await projectService.members(projectId);
      setMembers(data.data || []);
    } catch (err) {
      flash(getErrorMessage(err), true);
    }
  };

  const removeMember = async (userId) => {
    if (!window.confirm("Remove this member?")) return;
    try {
      await projectService.removeMember(projectId, userId);
      setMembers((prev) => prev.filter((m) => m.user?._id !== userId));
    } catch (err) {
      flash(getErrorMessage(err), true);
    }
  };

  const createNote = async (e) => {
    e.preventDefault();
    if (!noteContent.trim()) return;
    setBusy(true);
    try {
      await noteService.create(projectId, { content: noteContent });
      setNoteContent("");
      const { data } = await noteService.list(projectId);
      setNotes(data.data || []);
      flash("Note added");
    } catch (err) {
      flash(getErrorMessage(err), true);
    } finally {
      setBusy(false);
    }
  };

  const deleteNote = async (noteId) => {
    try {
      await noteService.remove(projectId, noteId);
      setNotes((prev) => prev.filter((n) => n._id !== noteId));
    } catch (err) {
      flash(getErrorMessage(err), true);
    }
  };

  if (loading) return <Spinner label="Loading project…" />;

  if (error) {
    return (
      <div className="space-y-4">
        <Alert>{error}</Alert>
        <Link to="/dashboard" className={btnSecondary}>
          <ArrowLeft size={16} /> Back
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            to="/dashboard"
            className="mb-3 inline-flex items-center gap-1 text-sm text-ink-muted hover:text-brand"
          >
            <ArrowLeft size={14} /> Projects
          </Link>
          <h1 className="font-display text-4xl">{project?.name}</h1>
          <p className="mt-1 max-w-2xl text-ink-muted">
            {project?.description || "No description"}
          </p>
          <div className="mt-3">
            <RoleBadge role={role} />
          </div>
        </div>
        {isAdmin ? (
          <button
            type="button"
            className={btnDanger}
            onClick={deleteProject}
            disabled={busy}
          >
            <Trash2 size={16} /> Delete project
          </button>
        ) : null}
      </div>

      {actionError ? <Alert>{actionError}</Alert> : null}
      {actionSuccess ? <Alert type="success">{actionSuccess}</Alert> : null}

      {isAdmin ? (
        <form
          onSubmit={saveProject}
          className="grid gap-3 rounded-2xl border border-line bg-panel p-4 sm:grid-cols-[1fr_1fr_auto]"
        >
          <input
            className={inputClass}
            value={editProject.name}
            onChange={(e) =>
              setEditProject((f) => ({ ...f, name: e.target.value }))
            }
            placeholder="Project name"
          />
          <input
            className={inputClass}
            value={editProject.description}
            onChange={(e) =>
              setEditProject((f) => ({ ...f, description: e.target.value }))
            }
            placeholder="Description"
          />
          <button className={btnSecondary} disabled={busy}>
            Save
          </button>
        </form>
      ) : null}

      <div className="flex gap-2 border-b border-line">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`-mb-px border-b-2 px-3 py-2 text-sm font-semibold capitalize ${
              tab === t
                ? "border-brand text-brand-dark"
                : "border-transparent text-ink-muted hover:text-ink"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "tasks" ? (
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-4">
            {canManageTasks ? (
              <form
                onSubmit={createTask}
                className="space-y-3 rounded-2xl border border-line bg-panel p-4"
              >
                <h2 className="font-semibold">New task</h2>
                <Field label="Title">
                  <input
                    className={inputClass}
                    value={taskForm.title}
                    onChange={(e) =>
                      setTaskForm((f) => ({ ...f, title: e.target.value }))
                    }
                  />
                </Field>
                <Field label="Description">
                  <textarea
                    className={`${inputClass} min-h-20`}
                    value={taskForm.description}
                    onChange={(e) =>
                      setTaskForm((f) => ({
                        ...f,
                        description: e.target.value,
                      }))
                    }
                  />
                </Field>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Assignee">
                    <select
                      className={inputClass}
                      value={taskForm.assignedTo}
                      onChange={(e) =>
                        setTaskForm((f) => ({
                          ...f,
                          assignedTo: e.target.value,
                        }))
                      }
                    >
                      <option value="">Unassigned</option>
                      {members.map((m) => (
                        <option key={m.user?._id} value={m.user?._id}>
                          {m.user?.username || m.user?.email}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Status">
                    <select
                      className={inputClass}
                      value={taskForm.status}
                      onChange={(e) =>
                        setTaskForm((f) => ({ ...f, status: e.target.value }))
                      }
                    >
                      <option value="todo">To do</option>
                      <option value="in_progress">In progress</option>
                      <option value="done">Done</option>
                    </select>
                  </Field>
                </div>
                <Field label="Attachments">
                  <input
                    type="file"
                    multiple
                    onChange={(e) => setFiles(Array.from(e.target.files || []))}
                  />
                </Field>
                <button className={btnPrimary} disabled={busy}>
                  <Plus size={16} /> Add task
                </button>
              </form>
            ) : null}

            {tasks.length === 0 ? (
              <EmptyState
                title="No tasks"
                description="Create a task to get started."
              />
            ) : (
              <ul className="space-y-3">
                {tasks.map((task) => (
                  <li
                    key={task._id}
                    className="rounded-2xl border border-line bg-panel p-4 transition hover:border-brand/40"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <button
                        type="button"
                        className="text-left"
                        onClick={() => openTask(task._id)}
                      >
                        <p className="font-semibold">{task.title}</p>
                        <p className="mt-1 line-clamp-2 text-sm text-ink-muted">
                          {task.description || "No description"}
                        </p>
                        <p className="mt-2 text-xs text-ink-muted">
                          Assigned to {task.assignedTo?.username || "anyone"}
                        </p>
                      </button>
                      <div className="flex flex-col items-end gap-2">
                        <StatusBadge status={task.status} />
                        {canManageTasks ? (
                          <select
                            className="rounded-lg border border-line px-2 py-1 text-xs"
                            value={task.status}
                            onChange={(e) =>
                              updateTaskStatus(task._id, e.target.value)
                            }
                          >
                            <option value="todo">todo</option>
                            <option value="in_progress">in_progress</option>
                            <option value="done">done</option>
                          </select>
                        ) : null}
                        {canManageTasks ? (
                          <button
                            type="button"
                            className="text-xs text-danger"
                            onClick={() => deleteTask(task._id)}
                          >
                            Delete
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <aside className="rounded-2xl border border-line bg-panel p-4">
            {!selectedTask ? (
              <p className="text-sm text-ink-muted">
                Select a task to view details and subtasks.
              </p>
            ) : (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold">{selectedTask.title}</h3>
                  <p className="mt-1 text-sm text-ink-muted">
                    {selectedTask.description || "No description"}
                  </p>
                  <div className="mt-2">
                    <StatusBadge status={selectedTask.status} />
                  </div>
                </div>

                {selectedTask.attachments?.length ? (
                  <div>
                    <p className="text-sm font-medium">Attachments</p>
                    <ul className="mt-1 space-y-1 text-sm">
                      {selectedTask.attachments.map((file, idx) => (
                        <li key={idx}>
                          <a
                            href={file.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-brand hover:underline"
                          >
                            File {idx + 1}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <div>
                  <p className="text-sm font-medium">Subtasks</p>
                  <ul className="mt-2 space-y-2">
                    {(selectedTask.subtasks || []).map((sub) => (
                      <li
                        key={sub._id}
                        className="flex items-center justify-between gap-2 rounded-lg bg-surface px-3 py-2 text-sm"
                      >
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={!!sub.isCompleted}
                            onChange={() => toggleSubtask(sub)}
                          />
                          <span
                            className={
                              sub.isCompleted
                                ? "line-through text-ink-muted"
                                : ""
                            }
                          >
                            {sub.title}
                          </span>
                        </label>
                        {canManageTasks ? (
                          <button
                            type="button"
                            className="text-xs text-danger"
                            onClick={() => removeSubtask(sub._id)}
                          >
                            Remove
                          </button>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                  {canManageTasks ? (
                    <form onSubmit={addSubtask} className="mt-3 flex gap-2">
                      <input
                        className={inputClass}
                        placeholder="New subtask"
                        value={subtaskTitle}
                        onChange={(e) => setSubtaskTitle(e.target.value)}
                      />
                      <button className={btnSecondary} type="submit">
                        Add
                      </button>
                    </form>
                  ) : null}
                </div>
              </div>
            )}
          </aside>
        </div>
      ) : null}

      {tab === "members" ? (
        <div className="space-y-4">
          {isAdmin ? (
            <form
              onSubmit={addMember}
              className="grid gap-3 rounded-2xl border border-line bg-panel p-4 sm:grid-cols-[1fr_auto_auto]"
            >
              <input
                className={inputClass}
                type="email"
                placeholder="member@email.com"
                value={memberForm.email}
                onChange={(e) =>
                  setMemberForm((f) => ({ ...f, email: e.target.value }))
                }
              />
              <select
                className={inputClass}
                value={memberForm.role}
                onChange={(e) =>
                  setMemberForm((f) => ({ ...f, role: e.target.value }))
                }
              >
                <option value="member">member</option>
                <option value="project_admin">project_admin</option>
                <option value="admin">admin</option>
              </select>
              <button className={btnPrimary} disabled={busy}>
                Add member
              </button>
            </form>
          ) : null}

          {members.length === 0 ? (
            <EmptyState title="No members" />
          ) : (
            <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-panel">
              {members.map((m) => (
                <li
                  key={m.user?._id || m._id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                >
                  <div>
                    <p className="font-medium">{m.user?.username || "User"}</p>
                    <p className="text-sm text-ink-muted">{m.user?.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {isAdmin ? (
                      <select
                        className="rounded-lg border border-line px-2 py-1 text-sm"
                        value={m.role}
                        onChange={(e) => changeRole(m.user?._id, e.target.value)}
                      >
                        <option value="member">member</option>
                        <option value="project_admin">project_admin</option>
                        <option value="admin">admin</option>
                      </select>
                    ) : (
                      <RoleBadge role={m.role} />
                    )}
                    {isAdmin ? (
                      <button
                        type="button"
                        className="text-sm text-danger"
                        onClick={() => removeMember(m.user?._id)}
                      >
                        Remove
                      </button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}

      {tab === "notes" ? (
        <div className="space-y-4">
          {isAdmin ? (
            <form
              onSubmit={createNote}
              className="space-y-3 rounded-2xl border border-line bg-panel p-4"
            >
              <Field label="New note">
                <textarea
                  className={`${inputClass} min-h-24`}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Meeting notes, decisions, links…"
                />
              </Field>
              <button className={btnPrimary} disabled={busy}>
                Add note
              </button>
            </form>
          ) : null}

          {notes.length === 0 ? (
            <EmptyState
              title="No notes yet"
              description="Admins can add project notes."
            />
          ) : (
            <ul className="space-y-3">
              {notes.map((note) => (
                <li
                  key={note._id}
                  className="rounded-2xl border border-line bg-panel p-4"
                >
                  <p className="whitespace-pre-wrap text-sm">{note.content}</p>
                  <div className="mt-3 flex items-center justify-between text-xs text-ink-muted">
                    <span>by {note.createdBy?.username || "unknown"}</span>
                    {isAdmin ? (
                      <button
                        type="button"
                        className="text-danger"
                        onClick={() => deleteNote(note._id)}
                      >
                        Delete
                      </button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
