export function Spinner({ label = "Loading…" }) {
  return (
    <div className="flex items-center justify-center gap-3 py-12 text-sm text-ink-muted">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-brand" />
      {label}
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
      <h3 className="font-display text-3xl">{title}</h3>

      {description && (
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-ink-muted">
          {description}
        </p>
      )}

      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Alert({ type = "error", children }) {
  const styles =
    type === "success"
      ? "border-green-200 bg-green-50 text-green-700"
      : type === "info"
        ? "border-purple-200 bg-purple-50 text-purple-700"
        : "border-red-200 bg-red-50 text-red-700";

  return (
    <div className={`rounded-xl border px-4 py-3 text-sm ${styles}`}>
      {children}
    </div>
  );
}

export function Field({ label, error, children }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-gray-900">
        {label}
      </span>

      {children}

      {error && (
        <span className="block text-xs text-red-600">
          {error}
        </span>
      )}
    </label>
  );
}

export const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10";

export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-black px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50";

export const btnSecondary =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-900 transition hover:-translate-y-0.5 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50";

export const btnDanger =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50";

export function StatusBadge({ status }) {
  const map = {
    todo: "bg-gray-100 text-gray-700",
    in_progress: "bg-orange-100 text-orange-700",
    done: "bg-green-100 text-green-700",
  };

  const label = {
    todo: "To do",
    in_progress: "In progress",
    done: "Done",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        map[status] || map.todo
      }`}
    >
      {label[status] || status}
    </span>
  );
}

export function RoleBadge({ role }) {
  return (
    <span className="inline-flex rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold capitalize text-purple-700">
      {(role || "member").replace("_", " ")}
    </span>
  );
}