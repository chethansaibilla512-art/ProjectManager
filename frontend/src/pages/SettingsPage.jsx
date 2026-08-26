import { useEffect, useState } from "react";
import { ShieldCheck, UserRound } from "lucide-react";

import { authService } from "../services/authService";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";

import {
  Alert,
  Field,
  btnPrimary,
  inputClass,
} from "../components/ui";

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();

  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const changePassword = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (
      !passwordForm.oldPassword ||
      !passwordForm.newPassword
    ) {
      setError("Both password fields are required");
      return;
    }

    setSaving(true);

    try {
      const { data } =
        await authService.changePassword(passwordForm);

      setMessage(data.message || "Password updated");

      setPasswordForm({
        oldPassword: "",
        newPassword: "",
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const resend = async () => {
    setError("");
    setMessage("");
    setResending(true);

    try {
      const { data } =
        await authService.resendVerification();

      setMessage(
        data.message || "Verification email sent"
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">

      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-purple-600">
          Account
        </p>

        <h1 className="mt-2 font-display text-5xl">
          Settings.
        </h1>

        <p className="mt-2 text-gray-500">
          Manage your profile and account security.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">

        {/* Profile */}

        <section className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-purple-50 text-purple-600">
              <UserRound size={18} />
            </div>

            <div>
              <h2 className="font-semibold">
                Profile
              </h2>

              <p className="text-xs text-gray-500">
                Your account information
              </p>
            </div>
          </div>

          <dl className="mt-6 divide-y divide-gray-100">
            <div className="flex justify-between gap-4 py-4">
              <dt className="text-sm text-gray-500">
                Username
              </dt>

              <dd className="text-sm font-medium">
                {user?.username}
              </dd>
            </div>

            <div className="flex justify-between gap-4 py-4">
              <dt className="text-sm text-gray-500">
                Email
              </dt>

              <dd className="text-sm font-medium">
                {user?.email}
              </dd>
            </div>

            <div className="flex justify-between gap-4 py-4">
              <dt className="text-sm text-gray-500">
                Verification
              </dt>

              <dd
                className={
                  user?.isEmailVerified
                    ? "text-sm font-semibold text-green-600"
                    : "text-sm font-semibold text-orange-600"
                }
              >
                {user?.isEmailVerified
                  ? "Verified"
                  : "Not verified"}
              </dd>
            </div>
          </dl>

          {!user?.isEmailVerified && (
            <button
              type="button"
              className={`${btnPrimary} mt-4 w-full`}
              onClick={resend}
              disabled={resending}
            >
              {resending
                ? "Sending…"
                : "Resend verification email"}
            </button>
          )}
        </section>

        {/* Security */}

        <form
          onSubmit={changePassword}
          className="rounded-2xl border border-gray-200 bg-white p-6"
        >
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-purple-50 text-purple-600">
              <ShieldCheck size={18} />
            </div>

            <div>
              <h2 className="font-semibold">
                Security
              </h2>

              <p className="text-xs text-gray-500">
                Update your password
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {error && <Alert>{error}</Alert>}

            {message && (
              <Alert type="success">{message}</Alert>
            )}

            <Field label="Current password">
              <input
                className={inputClass}
                type="password"
                value={passwordForm.oldPassword}
                onChange={(e) =>
                  setPasswordForm((f) => ({
                    ...f,
                    oldPassword: e.target.value,
                  }))
                }
              />
            </Field>

            <Field label="New password">
              <input
                className={inputClass}
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm((f) => ({
                    ...f,
                    newPassword: e.target.value,
                  }))
                }
              />
            </Field>

            <button
              className={`${btnPrimary} w-full`}
              disabled={saving}
            >
              {saving ? "Saving…" : "Update password"}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}