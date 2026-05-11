import { createFileRoute, Link } from "@tanstack/react-router";
import { CATEGORY_META } from "@/lib/seed-data";

export const Route = createFileRoute("/categories")({
  head: () => ({ meta: [{ title: "Categories — REVERS CANADA" }] }),
  component: () => (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <h1 className="text-3xl font-bold">Fundraiser categories</h1>
      <p className="mt-1 text-muted-foreground">Find causes you care about.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {Object.entries(CATEGORY_META).map(([name, m]) => (
          <Link key={name} to="/browse" search={{ category: name } as never}
            className="rounded-xl border p-6 transition hover:border-primary hover:shadow">
            <div className="text-4xl">{m.emoji}</div>
            <div className="mt-3 text-lg font-semibold">{name}</div>
            <div className="text-sm text-muted-foreground">{m.description}</div>
          </Link>
        ))}
      </div>
    </div>
  ),
});
