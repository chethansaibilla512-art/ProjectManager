import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, FolderKanban } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import {
  Alert,
  Field,
  btnPrimary,
  inputClass,
} from "../components/ui";
import { getErrorMessage } from "../services/api";

export default function RegisterPage() {
  const { user, register, loading } = useAuth();

  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    fullName: "",
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [success, setSuccess] = useState("");

  if (!loading && user) {
    return <Navigate to="/dashboard" replace />;
  }

  const validate = () => {
    const next = {};

    if (!form.username.trim() || form.username.length < 3) {
      next.username = "Username must be at least 3 characters";
    } else if (form.username !== form.username.toLowerCase()) {
      next.username = "Username must be lowercase";
    }

    if (!form.email.trim()) {
      next.email = "Email is required";
    }

    if (!form.password || form.password.length < 6) {
      next.password = "Password must be at least 6 characters";
    }

    setErrors(next);

    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setSubmitting(true);
    setApiError("");
    setSuccess("");

    try {
      const data = await register(form);

      setSuccess(
        data.message ||
          "Registered successfully. Check your email to verify your account."
      );

      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setApiError(
        getErrorMessage(err, "Registration failed")
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f8f7]">
      <div className="grid min-h-screen lg:grid-cols-2">

        {/* Visual */}

        <div className="relative hidden overflow-hidden bg-black p-10 text-white lg:flex lg:flex-col">
          <div className="absolute inset-0 opacity-30">
            <div className="grid-background absolute inset-0" />
          </div>

          <Link
            to="/login"
            className="relative z-10 flex items-center gap-3"
          >
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-white text-black">
              <FolderKanban size={20} />
            </div>

            <span className="font-display text-2xl">
              Project Camp
            </span>
          </Link>

          <div className="relative z-10 mt-auto pb-10">
            <p className="text-sm uppercase tracking-[0.2em] text-gray-400">
              Get started
            </p>

            <h1 className="mt-4 font-display text-7xl leading-[0.9]">
              Your team.
              <br />
              <span className="gradient-text">
                One workspace.
              </span>
            </h1>

            <p className="mt-8 max-w-md leading-7 text-gray-400">
              Create projects, invite teammates and manage
              everything from a single workspace.
            </p>
          </div>
        </div>

        {/* Form */}

        <div className="flex items-center justify-center px-5 py-12">
          <div className="w-full max-w-md">

            <div className="mb-8">
              <div className="mb-6 grid h-11 w-11 place-items-center rounded-xl bg-black text-white lg:hidden">
                <FolderKanban size={20} />
              </div>

              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-purple-600">
                Create your workspace
              </p>

              <h1 className="mt-2 font-display text-5xl">
                Get started.
              </h1>

              <p className="mt-3 text-sm text-gray-500">
                Create your Project Camp account.
              </p>
            </div>

            <form onSubmit={onSubmit} className="space-y-4">

              {apiError && <Alert>{apiError}</Alert>}

              {success && (
                <Alert type="success">{success}</Alert>
              )}

              <Field label="Username" error={errors.username}>
                <input
                  className={inputClass}
                  value={form.username}
                  placeholder="yourusername"
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      username: e.target.value,
                    }))
                  }
                />
              </Field>

              <Field label="Full name">
                <input
                  className={inputClass}
                  value={form.fullName}
                  placeholder="John Doe"
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      fullName: e.target.value,
                    }))
                  }
                />
              </Field>

              <Field label="Email" error={errors.email}>
                <input
                  className={inputClass}
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      email: e.target.value,
                    }))
                  }
                />
              </Field>

              <Field label="Password" error={errors.password}>
                <input
                  className={inputClass}
                  type="password"
                  placeholder="At least 6 characters"
                  value={form.password}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      password: e.target.value,
                    }))
                  }
                />
              </Field>

              <button
                type="submit"
                className={`${btnPrimary} group mt-2 w-full py-3.5`}
                disabled={submitting}
              >
                {submitting
                  ? "Creating account…"
                  : "Create account"}

                {!submitting && (
                  <ArrowRight
                    size={16}
                    className="transition group-hover:translate-x-1"
                  />
                )}
              </button>

              <p className="border-t border-gray-200 pt-5 text-center text-sm text-gray-500">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-purple-600"
                >
                  Sign in
                </Link>
              </p>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}