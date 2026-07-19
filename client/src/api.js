const BASE = import.meta.env.VITE_API_BASE || "";

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Request failed (${res.status})`);
  }
  return res.json();
}

export const api = {
  extractCv: async (file) => {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`${BASE}/api/cv/extract`, {
      method: "POST",
      body: form,
    });
    if (!res.ok) throw new Error("PDF extraction failed");
    return res.json();
  },
  analyze: (payload) => post("/api/analyze", payload),
  improveCv: (payload) => post("/api/cv/improve", payload),
  questions: (payload) => post("/api/interview/questions", payload),
  feedback: (payload) => post("/api/interview/feedback", payload),
};
