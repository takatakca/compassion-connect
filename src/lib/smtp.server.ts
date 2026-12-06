// Minimal SMTP client for transactional mail. Server-only.
// Fleet rule (2026-12-05): email goes through the existing SMTP service only; Resend is refused.
// No third-party dependency: implicit TLS (port 465) or STARTTLS (587/25), AUTH PLAIN/LOGIN.
import net from "node:net";
import tls from "node:tls";
import { randomUUID } from "node:crypto";

export interface SmtpConfig {
  host: string;
  port: number;
  /** true = implicit TLS from the first byte (465). false = plain then mandatory STARTTLS. */
  secure: boolean;
  user?: string;
  pass?: string;
  /** Only for local tests against a plaintext fake server. Never set in production. */
  allowInsecure?: boolean;
  /** Extra trusted CA (PEM) for an internal SMTP server; certificate checks stay on. */
  ca?: string;
  timeoutMs?: number;
}

export interface SmtpMessage {
  from: string;
  to: string;
  subject: string;
  text: string;
  /** Stable Message-ID so a retried webhook produces the same identifier. */
  messageId?: string;
}

/** Read SMTP settings from the environment. Returns null when mail is not configured. */
export function smtpConfigFromEnv(env: NodeJS.ProcessEnv = process.env): SmtpConfig | null {
  const host = env.SMTP_HOST?.trim();
  if (!host) return null;
  const port = Number(env.SMTP_PORT || "587");
  if (!Number.isInteger(port) || port <= 0 || port > 65535) return null;
  const flag = env.SMTP_SECURE?.trim().toLowerCase();
  const secure = flag ? ["true", "1", "yes"].includes(flag) : port === 465;
  return {
    host,
    port,
    secure,
    user: env.SMTP_USER || undefined,
    pass: env.SMTP_PASS || undefined,
  };
}

const CRLF = "\r\n";

function assertHeaderSafe(name: string, value: string) {
  if (/[\r\n]/.test(value)) throw new Error(`SMTP header injection rejected in ${name}`);
}

/** Extract the bare address from `Name <addr@x>` or `addr@x`. */
export function bareAddress(value: string): string {
  const m = value.match(/<([^<>\s]+@[^<>\s]+)>\s*$/);
  const addr = (m ? m[1] : value).trim();
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(addr)) throw new Error("Invalid email address");
  return addr;
}

function encodeHeaderWord(value: string): string {
  // RFC 2047 encoded-word for non-ASCII subjects (French accents).
  return /^[\x20-\x7e]*$/.test(value)
    ? value
    : `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`;
}

/** Build an RFC 5322 message. Body is base64 to keep UTF-8 and line lengths safe. */
export function buildMessage(msg: SmtpMessage, date = new Date()): string {
  for (const [k, v] of Object.entries({ from: msg.from, to: msg.to, subject: msg.subject })) {
    assertHeaderSafe(k, v);
  }
  const domain = bareAddress(msg.from).split("@")[1];
  const messageId = msg.messageId ? `<${msg.messageId}@${domain}>` : `<${randomUUID()}@${domain}>`;
  assertHeaderSafe("messageId", messageId);
  const body = Buffer.from(msg.text.replace(/\r?\n/g, CRLF), "utf8")
    .toString("base64")
    .replace(/.{1,76}/g, (line) => line + CRLF);
  return [
    `From: ${msg.from}`,
    `To: ${msg.to}`,
    `Subject: ${encodeHeaderWord(msg.subject)}`,
    `Date: ${date.toUTCString()}`,
    `Message-ID: ${messageId}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    body,
  ].join(CRLF);
}

type Sock = net.Socket | tls.TLSSocket;

class Conversation {
  private buf = "";
  private waiters: Array<(line: { code: number; text: string }) => void> = [];
  private failed: Error | null = null;

  constructor(public sock: Sock) {
    this.attach(sock);
  }

  attach(sock: Sock) {
    this.sock = sock;
    sock.setEncoding("utf8");
    sock.on("data", (chunk: string) => this.onData(chunk));
    sock.on("error", (err) => this.fail(err));
    sock.on("close", () => this.fail(new Error("SMTP connection closed")));
  }

  detach() {
    this.sock.removeAllListeners("data");
    this.sock.removeAllListeners("error");
    this.sock.removeAllListeners("close");
  }

  private fail(err: Error) {
    if (!this.failed) this.failed = err;
    const ws = this.waiters.splice(0);
    for (const w of ws) w({ code: 0, text: err.message });
  }

  private onData(chunk: string) {
    this.buf += chunk;
    // A reply is complete when a line has "NNN " (space) after the code.
    for (;;) {
      const lines = this.buf.split(CRLF);
      // The last element has no CRLF yet: never treat it as a finished line.
      const rest = lines.pop() ?? "";
      const lastIdx = lines.findIndex((l) => /^\d{3} /.test(l));
      if (lastIdx === -1) return;
      const reply = lines.slice(0, lastIdx + 1);
      this.buf = [...lines.slice(lastIdx + 1), rest].join(CRLF);
      const code = Number(reply[lastIdx].slice(0, 3));
      const w = this.waiters.shift();
      if (w) w({ code, text: reply.join("\n") });
    }
  }

  read(): Promise<{ code: number; text: string }> {
    if (this.failed) return Promise.resolve({ code: 0, text: this.failed.message });
    return new Promise((resolve) => this.waiters.push(resolve));
  }

  async cmd(line: string, expect: number[], label = line.split(" ")[0]): Promise<string> {
    this.sock.write(line + CRLF);
    return this.expect(expect, label);
  }

  async expect(expect: number[], label: string): Promise<string> {
    const r = await this.read();
    if (!expect.includes(r.code)) {
      // Never echo credentials; only the verb and the server code.
      throw new Error(`SMTP ${label} refused (${r.code || "no reply"})`);
    }
    return r.text;
  }
}

function tlsServername(host: string): string | undefined {
  // SNI must be a hostname, never an IP literal.
  return net.isIP(host) === 0 ? host : undefined;
}

function openSocket(cfg: SmtpConfig): { sock: Sock; ready: Promise<void> } {
  const opts = { host: cfg.host, port: cfg.port, servername: tlsServername(cfg.host), ca: cfg.ca };
  const sock = cfg.secure ? tls.connect(opts) : net.connect(opts);
  const ready = new Promise<void>((resolve, reject) => {
    sock.once(cfg.secure ? "secureConnect" : "connect", () => resolve());
    sock.once("error", reject);
    sock.once("close", () => reject(new Error("SMTP connection closed")));
  });
  return { sock, ready };
}

function upgrade(sock: net.Socket, host: string, ca?: string): Promise<tls.TLSSocket> {
  return new Promise((resolve, reject) => {
    const t = tls.connect({ socket: sock, servername: tlsServername(host), ca });
    t.once("secureConnect", () => resolve(t));
    t.once("error", reject);
  });
}

/** Send one message. Throws on any failure; callers decide how to degrade. */
export async function sendSmtp(cfg: SmtpConfig, msg: SmtpMessage): Promise<void> {
  const from = bareAddress(msg.from);
  const to = bareAddress(msg.to);
  const data = buildMessage(msg);
  // Total budget covers DNS, TCP connect, TLS handshake and the whole dialogue:
  // the receipt is sent inside the Stripe webhook response and must never hang it.
  const timeout = cfg.timeoutMs ?? 10_000;

  const { sock, ready } = openSocket(cfg);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error("SMTP timeout"));
      sock.destroy();
    }, timeout);
  });
  // Losing promises of a race must never surface as unhandled rejections.
  ready.catch(() => {});
  deadline.catch(() => {});
  let ok = false;
  let conv: Conversation | undefined;
  try {
    await Promise.race([ready, deadline]);
    conv = new Conversation(sock);
    const talk = dialogue(conv, cfg, sock, from, to, data);
    talk.catch(() => {});
    await Promise.race([talk, deadline]);
    ok = true;
  } finally {
    clearTimeout(timer);
    const s = conv?.sock ?? sock;
    if (ok) s.end();
    else s.destroy();
  }
}

async function dialogue(
  conv: Conversation,
  cfg: SmtpConfig,
  sock: Sock,
  from: string,
  to: string,
  data: string,
): Promise<void> {
  await conv.expect([220], "greeting");
  let ehlo = await conv.cmd("EHLO revers.local", [250]);

  if (!cfg.secure) {
    if (/STARTTLS/i.test(ehlo)) {
      await conv.cmd("STARTTLS", [220]);
      conv.detach();
      const secured = await upgrade(sock as net.Socket, cfg.host, cfg.ca);
      conv.attach(secured);
      ehlo = await conv.cmd("EHLO revers.local", [250]);
    } else if (!cfg.allowInsecure) {
      // Refuse to send credentials or donor data in clear text.
      throw new Error("SMTP server does not offer STARTTLS");
    }
  }

  if (cfg.user && cfg.pass) {
    if (/AUTH[ =][^\n]*PLAIN/i.test(ehlo)) {
      const token = Buffer.from(`\0${cfg.user}\0${cfg.pass}`, "utf8").toString("base64");
      await conv.cmd(`AUTH PLAIN ${token}`, [235]);
    } else {
      await conv.cmd("AUTH LOGIN", [334]);
      await conv.cmd(Buffer.from(cfg.user, "utf8").toString("base64"), [334], "AUTH user");
      await conv.cmd(Buffer.from(cfg.pass, "utf8").toString("base64"), [235], "AUTH pass");
    }
  }

  await conv.cmd(`MAIL FROM:<${from}>`, [250]);
  await conv.cmd(`RCPT TO:<${to}>`, [250, 251]);
  await conv.cmd("DATA", [354]);
  // Dot-stuffing (RFC 5321 §4.5.2).
  const stuffed = data.replace(/(^|\r\n)\./g, "$1..");
  conv.sock.write(stuffed + (stuffed.endsWith(CRLF) ? "" : CRLF) + "." + CRLF);
  await conv.expect([250], "DATA end");
  conv.sock.write("QUIT" + CRLF);
}
