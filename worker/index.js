export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/health") {
      return Response.json({ ok: true, service: "routemate-rider", time: new Date().toISOString() });
    }
    if (url.pathname.startsWith("/api/")) {
      return Response.json({ error: "Unknown API route" }, { status: 404 });
    }
    return env.ASSETS.fetch(request);
  }
};