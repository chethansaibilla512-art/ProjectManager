import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  FolderKanban,
  Plus,
  Sparkles,
} from "lucide-react";

import { projectService } from "../services/projectService";
import { getErrorMessage } from "../services/api";

import {
  Alert,
  EmptyState,
  Field,
  RoleBadge,
  Spinner,
  btnPrimary,
  btnSecondary,
  inputClass,
} from "../components/ui";

export default function DashboardPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
  });

  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await projectService.list();
      setItems(data.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createProject = async (e) => {
    e.preventDefault();

    setFormError("");

    if (!form.name.trim()) {
      setFormError("Project name is required");
      return;
    }

    setSaving(true);

    try {
      await projectService.create(form);

      setForm({
        name: "",
        description: "",
      });

      setShowForm(false);

      await load();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-10">

      {/* Hero */}

      <section className="relative overflow-hidden rounded-3xl bg-black px-6 py-10 text-white sm:px-10 sm:py-14">
        <div className="absolute inset-0 opacity-20">
          <div className="grid-background absolute inset-0" />
        </div>

        <div className="absolute -right-20 -top-32 h-72 w-72 rounded-full bg-purple-600/30 blur-3xl" />
        <div className="absolute -bottom-32 right-20 h-72 w-72 rounded-full bg-orange-500/20 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gray-400">
              <Sparkles size={14} />
              Workspace
            </div>

            <h1 className="font-display text-5xl leading-none sm:text-6xl">
              Your projects.
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-6 text-gray-400">
              Create projects, collaborate with teammates and
              keep your work moving forward.
            </p>
          </div>

          <button
            type="button"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-gray-100"
            onClick={() => setShowForm((v) => !v)}
          >
            <Plus size={17} />
            New project
          </button>
        </div>
      </section>

      {/* Create project */}

      {showForm && (
        <form
          onSubmit={createProject}
          className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          <div className="mb-5">
            <h2 className="font-display text-3xl">
              Create a project
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Give your new project a name and description.
            </p>
          </div>

          {formError && (
            <div className="mb-4">
              <Alert>{formError}</Alert>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Project name">
              <input
                className={inputClass}
                value={form.name}
                placeholder="Website redesign"
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    name: e.target.value,
                  }))
                }
              />
            </Field>

            <Field label="Description">
              <input
                className={inputClass}
                value={form.description}
                placeholder="Optional project summary"
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    description: e.target.value,
                  }))
                }
              />
            </Field>
          </div>

          <div className="mt-5 flex gap-3">
            <button
              className={btnPrimary}
              disabled={saving}
            >
              {saving ? "Creating…" : "Create project"}
            </button>

            <button
              type="button"
              className={btnSecondary}
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {error && <Alert>{error}</Alert>}

      {loading && <Spinner label="Loading projects…" />}

      {!loading && !error && items.length === 0 && (
        <EmptyState
          title="Your workspace is empty"
          description="Create your first project and start collaborating with your team."
          action={
            <button
              type="button"
              className={btnPrimary}
              onClick={() => setShowForm(true)}
            >
              <Plus size={16} />
              Create project
            </button>
          }
        />
      )}

      {/* Projects */}

      {!loading && items.length > 0 && (
        <section>
          <div className="mb-5 flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-purple-600">
                Workspace
              </p>

              <h2 className="mt-1 font-display text-4xl">
                All projects
              </h2>
            </div>

            <span className="text-sm text-gray-500">
              {items.length} project
              {items.length !== 1 ? "s" : ""}
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const project = item.project || item;

              return (
                <Link
                  key={project._id}
                  to={`/projects/${project._id}`}
                  className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 transition duration-200 hover:-translate-y-1 hover:border-purple-300 hover:shadow-xl hover:shadow-purple-100"
                >
                  <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-purple-100 opacity-0 blur-2xl transition group-hover:opacity-100" />

                  <div className="relative">
                    <div className="mb-6 flex items-center justify-between">
                      <div className="grid h-11 w-11 place-items-center rounded-xl bg-black text-white">
                        <FolderKanban size={19} />
                      </div>

                      <ArrowUpRight
                        size={19}
                        className="text-gray-300 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-purple-600"
                      />
                    </div>

                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-lg font-semibold">
                        {project.name}
                      </h3>

                      <RoleBadge role={item.role} />
                    </div>

                    <p className="mt-3 line-clamp-2 text-sm leading-6 text-gray-500">
                      {project.description ||
                        "No description provided."}
                    </p>

                    <div className="mt-7 border-t border-gray-100 pt-4 text-xs text-gray-400">
                      {project.members ?? "—"} members
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}