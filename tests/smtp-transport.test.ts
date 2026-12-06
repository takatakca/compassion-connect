// Transport-level SMTP tests: split replies, deadlines, real STARTTLS upgrade.
import test from "node:test";
import assert from "node:assert/strict";
import net from "node:net";
import tls from "node:tls";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sendSmtp } from "../src/lib/smtp.server";

const msg = { from: "dons@reverscanada.ca", to: "d@example.com", subject: "Test", text: "Bonjour" };

type Opts = { split?: boolean; starttls?: { key: string; cert: string } };

function server(opts: Opts) {
  const log: string[] = [];
  const srv = net.createServer((raw) => {
    let sock: net.Socket = raw;
    let buf = "";
    let inData = false;
    let tlsOn = false;
    const send = (text: string) => {
      if (!opts.split) return void sock.write(text);
      // Deliver every reply in two TCP chunks, cutting inside a line.
      const cut = Math.max(1, Math.floor(text.length / 2));
      sock.write(text.slice(0, cut));
      setTimeout(() => sock.write(text.slice(cut)), 15);
    };
    const onData = (chunk: Buffer | string) => {
      buf += chunk.toString();
      let i;
      while ((i = buf.indexOf("\r\n")) !== -1) {
        const line = buf.slice(0, i);
        buf = buf.slice(i + 2);
        if (inData) {
          if (line === ".") { inData = false; send("250 queued\r\n"); }
          continue;
        }
        log.push(line);
        const verb = line.split(" ")[0].toUpperCase();
        if (verb === "EHLO") {
          const caps = ["250-fake.example"];
          if (opts.starttls && !tlsOn) caps.push("250-STARTTLS");
          caps.push("250-AUTH PLAIN LOGIN", "250 8BITMIME");
          send(caps.join("\r\n") + "\r\n");
        } else if (verb === "STARTTLS" && opts.starttls) {
          sock.write("220 go ahead\r\n");
          sock.removeListener("data", onData);
          const secured = new tls.TLSSocket(sock, { isServer: true, ...opts.starttls });
          secured.on("error", () => {});
          secured.on("data", onData);
          sock = secured as unknown as net.Socket;
          tlsOn = true;
        } else if (verb === "AUTH") send("235 ok\r\n");
        else if (verb === "MAIL" || verb === "RCPT") send("250 ok\r\n");
        else if (verb === "DATA") { inData = true; send("354 go\r\n"); }
        else if (verb === "QUIT") { sock.write("221 bye\r\n"); sock.end(); }
        else send("502 ?\r\n");
      }
    };
    raw.on("data", onData);
    raw.on("error", () => {});
    raw.write("220 fake ESMTP\r\n");
  });
  return new Promise<{ port: number; log: string[]; close: () => void }>((resolve) =>
    srv.listen(0, "127.0.0.1", () =>
      resolve({ port: (srv.address() as net.AddressInfo).port, log, close: () => srv.close() }),
    ),
  );
}

function silentServer() {
  const sockets: net.Socket[] = [];
  const srv = net.createServer((s) => { sockets.push(s); s.on("error", () => {}); });
  return new Promise<{ port: number; close: () => void }>((resolve) =>
    srv.listen(0, "127.0.0.1", () =>
      resolve({
        port: (srv.address() as net.AddressInfo).port,
        close: () => { sockets.forEach((s) => s.destroy()); srv.close(); },
      }),
    ),
  );
}

test("replies split across TCP chunks are parsed only once complete", async () => {
  const srv = await server({ split: true });
  try {
    await sendSmtp({ host: "127.0.0.1", port: srv.port, secure: false, allowInsecure: true, user: "u", pass: "p" }, msg);
    assert.ok(srv.log.some((l) => l.startsWith("AUTH PLAIN")), "AUTH PLAIN capability must be read from the full EHLO reply");
  } finally { srv.close(); }
});

test("deadline covers the TLS handshake (silent peer on port 465)", async () => {
  const srv = await silentServer();
  const t0 = Date.now();
  try {
    await assert.rejects(sendSmtp({ host: "127.0.0.1", port: srv.port, secure: true, timeoutMs: 400 }, msg), /timeout/);
    assert.ok(Date.now() - t0 < 2000);
  } finally { srv.close(); }
});

test("deadline covers a silent greeting (plain connect)", async () => {
  const srv = await silentServer();
  try {
    await assert.rejects(sendSmtp({ host: "127.0.0.1", port: srv.port, secure: false, timeoutMs: 400 }, msg), /timeout/);
  } finally { srv.close(); }
});

function selfSigned() {
  const dir = mkdtempSync(join(tmpdir(), "smtp-cert-"));
  execFileSync("openssl", [
    "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "1", "-subj", "/CN=localhost",
    "-addext", "subjectAltName=DNS:localhost",
    "-keyout", join(dir, "key.pem"), "-out", join(dir, "cert.pem"),
  ], { stdio: "ignore" });
  return { key: readFileSync(join(dir, "key.pem"), "utf8"), cert: readFileSync(join(dir, "cert.pem"), "utf8") };
}

let pki: { key: string; cert: string } | null = null;
try { pki = selfSigned(); } catch { pki = null; }

// TLS-on-existing-socket is the production path under Node 22 (Docker runtime).
// Bun's node:tls shim stalls on it (Bun 1.3.2 in CI), so these two run under Node:
// `bun run test:node-smtp` bundles this file for Node and runs it with `node --test`.
const isBun = typeof (globalThis as { Bun?: unknown }).Bun !== "undefined";
const tlsSkip = !pki ? "openssl unavailable" : isBun ? "covered under Node by test:node-smtp" : false;

// Bun 1.3.2 ignores the node:test `skip` option, so the TLS tests are not registered there.
if (!tlsSkip) {
  test("STARTTLS upgrade, then AUTH and delivery over TLS", async () => {
    const srv = await server({ starttls: pki!, split: true });
    try {
      await sendSmtp({ host: "localhost", port: srv.port, secure: false, user: "u", pass: "p", ca: pki!.cert }, msg);
      const iTls = srv.log.indexOf("STARTTLS");
      const iAuth = srv.log.findIndex((l) => l.startsWith("AUTH"));
      assert.ok(iTls >= 0 && iAuth > iTls, "credentials only after the TLS upgrade");
      assert.ok(srv.log.includes("RCPT TO:<d@example.com>"));
    } finally { srv.close(); }
  });

  test("STARTTLS refuses an untrusted certificate (verification stays on)", async () => {
    const srv = await server({ starttls: pki! });
    try {
      await assert.rejects(sendSmtp({ host: "localhost", port: srv.port, secure: false, user: "u", pass: "p", timeoutMs: 3000 }, msg));
      assert.ok(!srv.log.some((l) => l.startsWith("AUTH")), "no credentials to an unverified server");
    } finally { srv.close(); }
  });
}
