export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return Response.json({
        ok: true,
        service: "naytix",
        environment: "test",
        stage: "foundation"
      }, {
        headers: {
          "Cache-Control": "no-store"
        }
      });
    }

    if (url.pathname.startsWith("/api/")) {
      return Response.json({
        ok: false,
        error: "not_implemented",
        message: "This NAYTIX API endpoint has not been implemented yet."
      }, { status: 501 });
    }

    return env.ASSETS.fetch(request);
  }
};
