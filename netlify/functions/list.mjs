import { getStore } from "@netlify/blobs";

export default async (req) => {
  const adminKey = process.env.ADMIN_KEY || "arslan_panel";
  const providedKey = req.headers.get("x-admin-key") || "";

  if (providedKey !== adminKey) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" }
    });
  }

  const store = getStore("credentials");
  const records = (await store.get("records", { type: "json" })) || [];

  if (req.method === "GET") {
    return new Response(JSON.stringify({ records }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  }

  if (req.method === "DELETE") {
    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    const updated = id === "all" ? [] : records.filter((r) => r.id !== id);
    await store.setJSON("records", updated);

    return new Response(JSON.stringify({ ok: true, records: updated }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  }

  return new Response(JSON.stringify({ error: "Method not allowed" }), {
    status: 405,
    headers: { "Content-Type": "application/json" }
  });
};
