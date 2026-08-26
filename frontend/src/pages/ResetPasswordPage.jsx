import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { authService } from "../services/authService";
import { getErrorMessage } from "../services/api";
import { Alert, Field, btnPrimary, inputClass } from "../components/ui";

export default function ResetPasswordPage() {
  const { resetToken } = useParams();
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!newPassword || newPassword.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await authService.resetPassword(resetToken, { newPassword });
      setSuccess(data.message || "Password reset successfully");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
      <div className="mb-6 text-center">
        <p className="font-display text-4xl">Choose a new password</p>
      </div>
      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-line bg-panel p-6">
        {error ? <Alert>{error}</Alert> : null}
        {success ? <Alert type="success">{success}</Alert> : null}
        <Field label="New password">
          <input
            className={inputClass}
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </Field>
        <button className={`${btnPrimary} w-full`} disabled={submitting}>
          {submitting ? "Saving…" : "Reset password"}
        </button>
        <Link to="/login" className="block text-center text-sm text-brand">
          Back to sign in
        </Link>
      </form>
    </div>
  );
}
