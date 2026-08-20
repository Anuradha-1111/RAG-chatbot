const messages = document.getElementById("messages");
const form = document.getElementById("chatForm");
const input = document.getElementById("message");
const send = document.getElementById("send");
const adminPanel = document.getElementById("adminPanel");
const adminToggle = document.getElementById("adminToggle");
const uploadBtn = document.getElementById("upload");
const status = document.getElementById("status");

let history = [];

function addMessage(role, content, sources = []) {
  const wrap = document.createElement("div");
  wrap.className = `msg ${role}`;
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = content;
  wrap.appendChild(bubble);

  if (sources.length) {
    const s = document.createElement("div");
    s.className = "sources";
    s.textContent = "Sources: " + sources.map(x => `${x.source} (${x.score})`).join(" · ");
    bubble.appendChild(s);
  }

  messages.appendChild(wrap);
  messages.scrollTop = messages.scrollHeight;
  return wrap;
}

function clearWelcome() {
  const welcome = messages.querySelector(".welcome");
  if (welcome) welcome.remove();
}

document.querySelectorAll(".suggestions button").forEach(btn => {
  btn.addEventListener("click", () => {
    input.value = btn.textContent;
    input.focus();
  });
});

adminToggle.addEventListener("click", () => adminPanel.classList.toggle("hidden"));

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const message = input.value.trim();
  if (!message) return;

  clearWelcome();
  addMessage("user", message);
  history.push({ role: "user", content: message });
  input.value = "";
  input.disabled = true;
  send.disabled = true;

  const typing = addMessage("assistant", "Searching the knowledge base…");
  typing.classList.add("typing");

  try {
    const r = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history })
    });
    const data = await r.json();
    typing.remove();

    if (!r.ok) throw new Error(data.error || "Request failed");
    addMessage("assistant", data.answer, data.sources || []);
    history.push({ role: "assistant", content: data.answer });
  } catch (err) {
    typing.remove();
    addMessage("assistant", `Sorry, something went wrong: ${err.message}`);
  } finally {
    input.disabled = false;
    send.disabled = false;
    input.focus();
  }
});

uploadBtn.addEventListener("click", async () => {
  const key = document.getElementById("adminKey").value.trim();
  const files = document.getElementById("files").files;
  const out = document.getElementById("uploadStatus");

  if (!key) return out.textContent = "Enter the admin key.";
  if (!files.length) return out.textContent = "Choose one or more documents.";

  const fd = new FormData();
  for (const file of files) fd.append("files", file);

  uploadBtn.disabled = true;
  out.textContent = "Uploading, extracting text, creating embeddings and indexing…";

  try {
    const r = await fetch("/api/admin/ingest", {
      method: "POST",
      headers: { "x-admin-key": key },
      body: fd
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || "Upload failed");
    out.textContent = data.results.map(x => `${x.source}: ${x.chunks} chunks indexed`).join("\n");
  } catch (e) {
    out.textContent = `Error: ${e.message}`;
  } finally {
    uploadBtn.disabled = false;
  }
});

fetch("/api/health")
  .then(r => r.json())
  .then(data => {
    status.textContent = data.ok ? "● Service online" : "● Configuration issue";
  })
  .catch(() => status.textContent = "● Service unavailable");
