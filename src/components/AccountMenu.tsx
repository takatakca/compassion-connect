import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Mail, Smartphone, UserRound } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { getTakatakStatus } from "@/lib/takatak/status.functions";
import { pickAuthAdapter } from "@/lib/takatak/auth";

const T = {
  en: {
    account: "Account",
    takatak: "Continue with TAKATAK",
    google: "Continue with Google",
    email: "Continue with email",
    sms: "Sign in / SMS verification",
    smsSub: "Code sent to your phone",
    create: "Create an account",
    notConnected: "TAKATAK account not connected yet — preview sign-in on REVERS.",
    connected: "Your account is managed by TAKATAK.",
  },
  es: {
    account: "Cuenta",
    takatak: "Continuar con TAKATAK",
    google: "Continuar con Google",
    email: "Continuar con correo",
    sms: "Verificación por SMS",
    smsSub: "Código enviado a su teléfono",
    create: "Crear una cuenta",
    notConnected: "Acceso de prueba en REVERS. TAKATAK todavía no está conectado.",
    connected: "TAKATAK gestiona su cuenta.",
  },
  fr: {
    account: "Compte",
    takatak: "Continuer avec TAKATAK",
    google: "Continuer avec Google",
    email: "Continuer par courriel",
    sms: "Connexion / vérification SMS",
    smsSub: "Code envoyé sur votre téléphone",
    create: "Créer un compte",
    notConnected: "Compte TAKATAK pas encore connecté — connexion d'aperçu sur REVERS.",
    connected: "Votre compte est géré par TAKATAK.",
  },
};

function GoogleG() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"
      />
      <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1z" />
      <path
        fill="#EA4335"
        d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z"
      />
    </svg>
  );
}

export function AccountMenu({ triggerClassName = "" }: { triggerClassName?: string }) {
  const { uiLang: lang } = useI18n();
  const c = T[lang];
  const { data: status } = useQuery({
    queryKey: ["takatak-status"],
    queryFn: () => getTakatakStatus(),
    staleTime: 300_000,
  });
  const adapter = pickAuthAdapter(status);
  const viaTakatak = adapter.kind === "takatak";
  const providers = status?.providers ?? [];
  // On TAKATAK, only show providers TAKATAK has enabled. In preview, REVERS's own methods.
  const show = (p: "google" | "email_otp" | "sms") => (viaTakatak ? providers.includes(p) : true);
  const row =
    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] transition hover:bg-muted";

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className={`rounded-full ${triggerClassName}`}>
          <UserRound className="h-4 w-4" />
          {c.account}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 rounded-2xl p-2">
        {viaTakatak && (
          <button
            type="button"
            onClick={() => adapter.startLogin("/dashboard")}
            className="mb-1 flex w-full items-center justify-center rounded-full border-2 border-foreground px-4 py-2.5 font-semibold"
          >
            {c.takatak}
          </button>
        )}
        {show("google") &&
          (viaTakatak ? (
            <button type="button" onClick={() => adapter.startLogin("/dashboard")} className={row}>
              <GoogleG />
              {c.google}
            </button>
          ) : (
            <Link to="/login" className={`${row} border-2 border-foreground font-semibold`}>
              <GoogleG />
              {c.google}
            </Link>
          ))}
        {show("email_otp") &&
          (viaTakatak ? (
            <button type="button" onClick={() => adapter.startLogin("/dashboard")} className={row}>
              <Mail className="h-4 w-4 text-primary" />
              {c.email}
            </button>
          ) : (
            <Link to="/login" className={row}>
              <Mail className="h-4 w-4 text-primary" />
              {c.email}
            </Link>
          ))}
        {show("sms") &&
          (viaTakatak ? (
            <button type="button" onClick={() => adapter.startLogin("/dashboard")} className={row}>
              <Smartphone className="h-4 w-4 text-primary" />
              <span>
                {c.sms}
                <span className="block text-xs text-muted-foreground">{c.smsSub}</span>
              </span>
            </button>
          ) : (
            <Link to="/auth/sms" className={row}>
              <Smartphone className="h-4 w-4 text-primary" />
              <span>
                {c.sms}
                <span className="block text-xs text-muted-foreground">{c.smsSub}</span>
              </span>
            </Link>
          ))}
        {viaTakatak ? (
          <Button
            type="button"
            className="mt-2 w-full rounded-full"
            onClick={() => adapter.startSignup("/dashboard")}
          >
            {c.create}
          </Button>
        ) : (
          <Button asChild className="mt-2 w-full rounded-full">
            <Link to="/signup">{c.create}</Link>
          </Button>
        )}
        <p className="mt-2 px-2 pb-1 text-[11px] leading-snug text-muted-foreground">
          {viaTakatak ? c.connected : c.notConnected}
        </p>
      </PopoverContent>
    </Popover>
  );
}
