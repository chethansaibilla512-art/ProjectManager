import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Check, FolderKanban } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import {
  Alert,
  Field,
  btnPrimary,
  inputClass,
} from "../components/ui";
import { getErrorMessage } from "../services/api";

export default function LoginPage() {
  const { user, login, loading } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");

  if (!loading && user) {
    return (
      <Navigate
        to={location.state?.from?.pathname || "/dashboard"}
        replace
      />
    );
  }

  const validate = () => {
    const next = {};

    if (!form.email.trim()) {
      next.email = "Email is required";
    } else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      next.email = "Enter a valid email";
    }

    if (!form.password) {
      next.password = "Password is required";
    }

    setErrors(next);

    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setSubmitting(true);
    setApiError("");

    try {
      await login(form);

      navigate(
        location.state?.from?.pathname || "/dashboard",
        { replace: true }
      );
    } catch (err) {
      setApiError(getErrorMessage(err, "Login failed"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f8f7]">
      <div className="grid min-h-screen lg:grid-cols-2">

        {/* Left visual section */}

        <div className="relative hidden overflow-hidden bg-black p-10 text-white lg:flex lg:flex-col">
          <div className="absolute inset-0 opacity-30">
            <div className="grid-background absolute inset-0" />
          </div>

          <div className="relative z-10">
            <Link to="/" className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-white text-black">
                <FolderKanban size={20} />
              </div>

              <span className="font-display text-2xl">
                Project Camp
              </span>
            </Link>
          </div>

          <div className="relative z-10 mt-auto max-w-xl pb-10">
            <p className="mb-5 text-sm font-medium uppercase tracking-[0.2em] text-gray-400">
              Project management
            </p>

            <h1 className="font-display text-7xl leading-[0.9]">
              Build.
              <br />
              <span className="gradient-text">Collaborate.</span>
              <br />
              Ship.
            </h1>

            <p className="mt-8 max-w-md text-base leading-7 text-gray-400">
              Manage projects, coordinate teammates and keep
              every task moving forward from one place.
            </p>

            <div className="mt-8 space-y-3 text-sm text-gray-300">
              {[
                "Organize projects and tasks",
                "Collaborate with your team",
                "Track progress in one place",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <span className="grid h-5 w-5 place-items-center rounded-full bg-white/10">
                    <Check size={12} />
                  </span>
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Login section */}

        <div className="flex items-center justify-center px-5 py-12">
          <div className="w-full max-w-md">

            <div className="mb-10">
              <div className="mb-6 grid h-11 w-11 place-items-center rounded-xl bg-black text-white lg:hidden">
                <FolderKanban size={20} />
              </div>

              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-purple-600">
                Welcome back
              </p>

              <h2 className="mt-2 font-display text-5xl leading-none">
                Sign in.
              </h2>

              <p className="mt-4 text-sm leading-6 text-gray-500">
                Access your projects and continue where you left off.
              </p>
            </div>

            <form onSubmit={onSubmit} className="space-y-5">

              {apiError && <Alert>{apiError}</Alert>}

              <Field label="Email" error={errors.email}>
                <input
                  className={inputClass}
                  type="email"
                  autoComplete="email"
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
                  autoComplete="current-password"
                  placeholder="••••••••"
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
                className={`${btnPrimary} group w-full py-3.5`}
                disabled={submitting}
              >
                {submitting ? "Signing in…" : "Sign in"}

                {!submitting && (
                  <ArrowRight
                    size={16}
                    className="transition group-hover:translate-x-1"
                  />
                )}
              </button>

              <div className="flex items-center justify-between border-t border-gray-200 pt-5 text-sm">
                <Link
                  to="/forgot-password"
                  className="text-gray-500 transition hover:text-black"
                >
                  Forgot password?
                </Link>

                <Link
                  to="/register"
                  className="font-semibold text-purple-600 hover:text-purple-700"
                >
                  Create account →
                </Link>
              </div>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}