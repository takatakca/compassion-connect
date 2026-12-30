import { pathToFileURL } from "node:url";

export async function monitor(origin, expected, request = fetch, emit = console.log) {
  if (!/^[0-9a-f]{40}$/.test(expected)) throw new Error("Supply the full Git commit");
  const target = new URL(origin);
  if (
    target.href !== target.origin + "/" ||
    !(
      target.protocol === "https:" ||
      (target.protocol === "http:" && target.hostname === "127.0.0.1")
    )
  )
    throw new Error("Invalid origin");
  const paths = ["/", "/get-help", "/api/health"];
  const checks = await Promise.all(
    paths.map(async (path) => {
      try {
        const r = await request(new URL(path, target), {
          redirect: "manual",
          headers: { "cache-control": "no-cache" },
          signal: AbortSignal.timeout(10000),
        });
        const type = r.headers.get("content-type") ?? "";
        if (path === "/api/health") {
          const health = type.includes("application/json") ? await r.json() : null;
          const revision = /^[0-9a-f]{40}$/.test(health?.revision) ? health.revision : null;
          return {
            path,
            status: r.status,
            revision,
            ok: r.status === 200 && health?.status === "ok" && revision === expected,
          };
        }
        const body = await r.text();
        return {
          path,
          status: r.status,
          ok:
            r.status === 200 &&
            type.includes("text/html") &&
            body.includes("<main") &&
            body.includes(path === "/" ? "REVERS" : "topic=help"),
        };
      } catch {
        return { path, ok: false, status: null };
      }
    }),
  );
  const ok = checks.every((x) => x.ok);
  emit(
    JSON.stringify({
      at: new Date().toISOString(),
      origin: target.origin,
      expected,
      checks,
      level: ok ? "OK" : "ALERT",
    }),
  );
  return ok;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , origin, expected] = process.argv;
  if (!(await monitor(origin, expected))) process.exitCode = 1;
}
