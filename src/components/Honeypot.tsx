// Honeypot field — bots fill it, humans don't (display:none).
// Placeholder anti-spam. Check `value === ""` server-side before processing.
export function Honeypot({ name = "website_url", value, onChange }: {
  name?: string; value: string; onChange: (v: string) => void;
}) {
  return (
    <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", height: 0, overflow: "hidden" }}>
      <label>Leave this empty
        <input tabIndex={-1} autoComplete="off" name={name} value={value} onChange={(e) => onChange(e.target.value)} />
      </label>
    </div>
  );
}

// Lightweight CAPTCHA placeholder (no provider wired yet).
// Replace with hCaptcha/Turnstile/reCAPTCHA before production.
export function CaptchaPlaceholder({ onChange }: { onChange: (token: string) => void }) {
  return (
    <div className="rounded-md border border-dashed bg-muted/30 p-3 text-xs text-muted-foreground">
      <label className="flex items-center gap-2">
        <input type="checkbox" onChange={(e) => onChange(e.target.checked ? "placeholder-token" : "")} />
        I am not a robot (placeholder — wire hCaptcha/Turnstile before launch)
      </label>
    </div>
  );
}
