import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { LangProvider } from "@/lib/i18n";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { Toaster } from "@/components/ui/sonner";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {error instanceof Error ? error.message : String(error)}
        </p>
        <button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="mt-6 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "REVERS CANADA — Raise funds. Support people. Help communities." },
      {
        name: "description",
        content:
          "Canadian crowdfunding platform for medical, memorial, family, community and animal causes. Start a fundraiser in minutes.",
      },
      {
        property: "og:title",
        content: "REVERS CANADA — Raise funds. Support people. Help communities.",
      },
      {
        property: "og:description",
        content:
          "Canadian crowdfunding platform for medical, memorial, family, community and animal causes. Start a fundraiser in minutes.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      {
        name: "twitter:title",
        content: "REVERS CANADA — Raise funds. Support people. Help communities.",
      },
      {
        name: "twitter:description",
        content:
          "Canadian crowdfunding platform for medical, memorial, family, community and animal causes. Start a fundraiser in minutes.",
      },
      {
        property: "og:image",
        content:
          "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/ffffe9a8-9c79-4cd6-9e46-2c895e677f4d/id-preview-95e4b8a7--f81e12f8-ef84-4fcb-ac2a-c59840e853b8.lovable.app-1780700254642.png",
      },
      {
        name: "twitter:image",
        content:
          "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/ffffe9a8-9c79-4cd6-9e46-2c895e677f4d/id-preview-95e4b8a7--f81e12f8-ef84-4fcb-ac2a-c59840e853b8.lovable.app-1780700254642.png",
      },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <LangProvider>
        <div className="flex min-h-screen flex-col">
          <SiteHeader />
          <main id="content" tabIndex={-1} className="min-w-0 flex-1">
            <Outlet />
          </main>
          <SiteFooter />
        </div>
        <Toaster />
      </LangProvider>
    </QueryClientProvider>
  );
}
