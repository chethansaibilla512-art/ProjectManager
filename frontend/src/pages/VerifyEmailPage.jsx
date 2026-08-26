import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { authService } from "../services/authService";
import { getErrorMessage } from "../services/api";
import { Alert, Spinner } from "../components/ui";

export default function VerifyEmailPage() {
  const { verificationToken } = useParams();
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { data } = await authService.verifyEmail(verificationToken);
        if (!alive) return;
        setStatus("success");
        setMessage(data.message || "Email verified");
      } catch (err) {
        if (!alive) return;
        setStatus("error");
        setMessage(getErrorMessage(err));
      }
    })();
    return () => {
      alive = false;
    };
  }, [verificationToken]);

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
      <div className="rounded-2xl border border-line bg-panel p-6 text-center">
        <p className="font-display text-3xl">Email verification</p>
        <div className="mt-4">
          {status === "loading" ? <Spinner label="Verifying…" /> : null}
          {status === "success" ? <Alert type="success">{message}</Alert> : null}
          {status === "error" ? <Alert>{message}</Alert> : null}
        </div>
        <Link to="/login" className="mt-6 inline-block text-sm font-medium text-brand">
          Continue to sign in
        </Link>
      </div>
    </div>
  );
}
