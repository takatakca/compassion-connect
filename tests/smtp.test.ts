import test from "node:test";
import assert from "node:assert/strict";
import net from "node:net";
import { readFileSync } from "node:fs";
import { bareAddress, buildMessage, sendSmtp, smtpConfigFromEnv } from "../src/lib/smtp.server";

// Fake plaintext SMTP server recording the dialogue. Used only with allowInsecure.
function fakeServer(opts: { auth?: "PLAIN" | "LOGIN"; starttls?: boolean; rejectRcpt?: boolean }) {
  const log: string[] = [];
  let data = "";
  const server = net.createServer((sock) => {
    let inData = false;
    let buf = "";
    sock.setEncoding("utf8");
    sock.write("220 fake ESMTP\r\n");
    sock.on("data", (chunk: string) => {
      buf += chunk;
      let idx;
      while ((idx = buf.indexOf("\r\n")) !== -1) {
        const line = buf.slice(0, idx);
        buf = buf.slice(idx + 2);
        if (inData) {
          if (line === ".") {
            inData = false;
            sock.write("250 queued\r\n");
          } else data += line + "\r\n";
          continue;
        }
        log.push(line);
        const verb = line.split(" ")[0].toUpperCase();
        if (verb === "EHLO") {
          const caps = ["250-fake"];
          if (opts.starttls) caps.push("250-STARTTLS");
          if (opts.auth) caps.push(`250-AUTH ${opts.auth}`);
          caps.push("250 8BITMIME");
          sock.write(caps.join("\r\n") + "\r\n");
        } else if (verb === "AUTH" && line.includes("PLAIN")) sock.write("235 ok\r\n");
        else if (verb === "AUTH") sock.write("334 VXNlcm5hbWU6\r\n");
        else if (log.at(-2) === "AUTH LOGIN") sock.write("334 UGFzc3dvcmQ6\r\n");
        else if (log.at(-3) === "AUTH LOGIN") sock.write("235 ok\r\n");
        else if (verb === "MAIL") sock.write("250 ok\r\n");
        else if (verb === "RCPT") sock.write(opts.rejectRcpt ? "550 no such user\r\n" : "250 ok\r\n");
        else if (verb === "DATA") {
          inData = true;
          sock.write("354 go\r\n");
        } else if (verb === "QUIT") {
          sock.write("221 bye\r\n");
          sock.end();
        } else sock.write("502 ?\r\n");
      }
    });
  });
  return new Promise<{ port: number; log: string[]; data: () => string; close: () => void }>((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const port = (server.address() as net.AddressInfo).port;
      resolve({ port, log, data: () => data, close: () => server.close() });
    });
  });
}

const msg = {
  from: "REVERS CANADA <dons@reverscanada.ca>",
  to: "donateur@example.com",
  subject: "Confirmation de votre don — merci",
  text: "Bonjour,\n.ligne qui commence par un point\nMerci !",
  messageId: "revers-donation-abc",
};

test("sends with AUTH PLAIN, dot-stuffing and UTF-8 subject", async () => {
  const srv = await fakeServer({ auth: "PLAIN" });
  try {
    await sendSmtp({ host: "127.0.0.1", port: srv.port, secure: false, allowInsecure: true, user: "u", pass: "p" }, msg);
    assert.ok(srv.log.some((l) => l.startsWith("AUTH PLAIN ")));
    assert.ok(srv.log.includes("MAIL FROM:<dons@reverscanada.ca>"));
    assert.ok(srv.log.includes("RCPT TO:<donateur@example.com>"));
    const raw = srv.data();
    assert.match(raw, /Subject: =\?UTF-8\?B\?/);
    assert.match(raw, /Message-ID: <revers-donation-abc@reverscanada\.ca>/);
    const body = Buffer.from(raw.split("\r\n\r\n")[1].replace(/\r\n/g, ""), "base64").toString("utf8");
    assert.match(body, /\.ligne qui commence/);
  } finally {
    srv.close();
  }
});

test("falls back to AUTH LOGIN", async () => {
  const srv = await fakeServer({ auth: "LOGIN" });
  try {
    await sendSmtp({ host: "127.0.0.1", port: srv.port, secure: false, allowInsecure: true, user: "u", pass: "p" }, msg);
    assert.ok(srv.log.includes("AUTH LOGIN"));
  } finally {
    srv.close();
  }
});

test("refuses clear-text delivery when STARTTLS is absent (production default)", async () => {
  const srv = await fakeServer({ auth: "PLAIN" });
  try {
    await assert.rejects(
      sendSmtp({ host: "127.0.0.1", port: srv.port, secure: false, user: "u", pass: "p" }, msg),
      /STARTTLS/,
    );
    assert.ok(!srv.log.some((l) => l.startsWith("AUTH")), "credentials must never be sent in clear");
  } finally {
    srv.close();
  }
});

test("rejected recipient surfaces an error without leaking credentials", async () => {
  const srv = await fakeServer({ auth: "LOGIN", rejectRcpt: true });
  try {
    await assert.rejects(
      sendSmtp({ host: "127.0.0.1", port: srv.port, secure: false, allowInsecure: true, user: "u", pass: "secret-pass" }, msg),
      (err: Error) => /RCPT refused \(550\)/.test(err.message) && !err.message.includes("c2VjcmV0"),
    );
  } finally {
    srv.close();
  }
});

test("header injection and invalid addresses are rejected", () => {
  assert.throws(() => buildMessage({ ...msg, subject: "x\r\nBcc: a@b.co" }), /injection/);
  assert.throws(() => bareAddress("not-an-address"), /Invalid/);
  assert.equal(bareAddress("Nom <a@b.co>"), "a@b.co");
});

test("SMTP configuration from environment", () => {
  assert.equal(smtpConfigFromEnv({}), null);
  assert.deepEqual(smtpConfigFromEnv({ SMTP_HOST: "mail.x.ca", SMTP_PORT: "465" }), {
    host: "mail.x.ca", port: 465, secure: true, user: undefined, pass: undefined,
  });
  assert.equal(smtpConfigFromEnv({ SMTP_HOST: "mail.x.ca" })?.secure, false);
  assert.equal(smtpConfigFromEnv({ SMTP_HOST: "mail.x.ca", SMTP_PORT: "abc" }), null);
});

test("Resend is no longer referenced by the receipt sender", () => {
  const src = readFileSync(new URL("../src/lib/emails.server.ts", import.meta.url), "utf8");
  assert.ok(!/resend\.com|RESEND_/.test(src));
  assert.match(src, /sendSmtp/);
});
