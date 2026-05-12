import { Link } from "@tanstack/react-router";
import { Heart, Menu, LayoutDashboard, LogOut } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth, signOut } from "@/hooks/use-auth";

export function SiteHeader() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const links = [
    { to: "/browse", label: "Browse" },
    { to: "/categories", label: "Categories" },
    { to: "/how-it-works", label: "How it works" },
    { to: "/about", label: "About" },
  ] as const;

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-primary text-primary-foreground">
            <Heart className="h-4 w-4" fill="currentColor" />
          </span>
          <span className="text-lg font-bold tracking-tight">
            REVERS <span className="text-primary">CANADA</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="text-sm font-medium text-foreground/70 transition-colors hover:text-foreground"
              activeProps={{ className: "text-foreground" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Button asChild variant="ghost" size="sm"><Link to="/dashboard"><LayoutDashboard className="h-4 w-4" />Dashboard</Link></Button>
              <Button variant="ghost" size="sm" onClick={signOut}><LogOut className="h-4 w-4" />Log out</Button>
            </>
          ) : (
            <Button asChild variant="ghost" size="sm"><Link to="/login">Log in</Link></Button>
          )}
          <Button asChild size="sm">
            <Link to="/start">Start a fundraiser</Link>
          </Button>
        </div>
        <button
          className="md:hidden"
          aria-label="Open menu"
          onClick={() => setOpen((v) => !v)}
        >
          <Menu className="h-6 w-6" />
        </button>
      </div>
      {open && (
        <div className="border-t md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3">
            {links.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="rounded px-2 py-2 text-sm hover:bg-accent"
              >
                {l.label}
              </Link>
            ))}
            <Link to="/login" onClick={() => setOpen(false)} className="rounded px-2 py-2 text-sm hover:bg-accent">
              Log in
            </Link>
            <Button asChild size="sm" className="mt-2">
              <Link to="/start" onClick={() => setOpen(false)}>Start a fundraiser</Link>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t bg-secondary text-secondary-foreground">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-primary text-primary-foreground">
              <Heart className="h-4 w-4" fill="currentColor" />
            </span>
            <span className="text-lg font-bold">REVERS CANADA</span>
          </div>
          <p className="mt-3 text-sm text-secondary-foreground/70">
            Helping Canadians raise funds for the people and causes they love.
          </p>
        </div>
        <FooterCol title="Platform" links={[
          { to: "/browse", label: "Browse fundraisers" },
          { to: "/categories", label: "Categories" },
          { to: "/start", label: "Start a fundraiser" },
          { to: "/how-it-works", label: "How it works" },
        ]} />
        <FooterCol title="Trust" links={[
          { to: "/trust-safety", label: "Trust & Safety" },
          { to: "/help", label: "Help Center" },
          { to: "/terms", label: "Terms" },
          { to: "/privacy", label: "Privacy" },
        ]} />
        <FooterCol title="Account" links={[
          { to: "/login", label: "Log in" },
          { to: "/signup", label: "Sign up" },
          { to: "/dashboard", label: "Dashboard" },
        ]} />
      </div>
      <div className="border-t border-white/10 py-6 text-center text-xs text-secondary-foreground/60">
        © {new Date().getFullYear()} REVERS CANADA. Made with ❤ across Canada.
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { to: string; label: string }[] }) {
  return (
    <div>
      <h4 className="mb-3 text-sm font-semibold">{title}</h4>
      <ul className="space-y-2">
        {links.map((l) => (
          <li key={l.to}>
            <Link to={l.to} className="text-sm text-secondary-foreground/70 hover:text-secondary-foreground">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
