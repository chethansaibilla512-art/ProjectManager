const base = "http://localhost:8000/api/v1";
const email = `cb${Date.now()}@example.com`;
const username = `cb${Date.now()}`.slice(0, 16).toLowerCase();

async function req(method, path, body, token) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`${method} ${path} -> ${res.status}: ${json.message || JSON.stringify(json)}`);
  }
  return json;
}

try {
  console.log("health", await req("GET", "/healthcheck/"));
  console.log("register", (await req("POST", "/auth/register", {
    email,
    username,
    password: "password123",
    fullName: "CB Test",
  })).message);
  const login = await req("POST", "/auth/login", { email, password: "password123" });
  const token = login.data.accessToken;
  console.log("login ok", !!token);
  console.log("me", (await req("GET", "/auth/current-user", null, token)).data.email);
  const project = await req("POST", "/projects", {
    name: `Demo ${Date.now()}`,
    description: "API smoke test",
  }, token);
  const projectId = project.data._id;
  console.log("project", projectId);
  const projects = await req("GET", "/projects", null, token);
  console.log("projects count", projects.data.length);
  const task = await req("POST", `/tasks/${projectId}`, {
    title: "First task",
    description: "Do it",
    status: "todo",
  }, token);
  console.log("task", task.data._id);
  const note = await req("POST", `/notes/${projectId}`, {
    content: "Kickoff note",
  }, token);
  console.log("note", note.data._id);
  console.log("ALL_SMOKE_TESTS_PASSED");
} catch (err) {
  console.error("SMOKE_FAILED", err.message);
  process.exit(1);
}
