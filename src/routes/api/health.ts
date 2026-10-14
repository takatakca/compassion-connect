import { createFileRoute } from "@tanstack/react-router";

// Lightweight liveness and immutable build identity.
// No runtime secrets, account information or database data are exposed.
export const Route = createFileRoute("/api/health")({
  server: {
    handlers: {
      GET: async () =>
        new Response(JSON.stringify({
          status: "ok",
          revision: import.meta.env.VITE_RELEASE_SHA || "unknown",
        }), {
          status: 200,
          headers: {
            "content-type": "application/json; charset=utf-8",
            "cache-control": "no-store",
          },
        }),
    },
  },
});
