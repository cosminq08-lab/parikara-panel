import { getStore } from "@netlify/blobs";

export default async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204 });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" }
    });
  }

  try {
    const body = await req.json();
    const accountNumber = String(body.accountNumber || "").trim();
    const accountPassword = String(body.accountPassword || "").trim();

    if (!accountNumber || !accountPassword) {
      return new Response(JSON.stringify({ error: "Missing fields" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const store = getStore("credentials");
    const existing = (await store.get("records", { type: "json" })) || [];

    const entry = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      number: accountNumber,
      password: accountPassword,
      createdAt: new Date().toLocaleString("ru-RU", { timeZone: "Asia/Ashgabat" })
    };

    existing.unshift(entry);
    await store.setJSON("records", existing);

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: "Server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};
