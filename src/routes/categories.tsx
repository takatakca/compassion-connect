import { createFileRoute, Link } from "@tanstack/react-router";
import { CATEGORY_META } from "@/lib/seed-data";
import { useI18n } from "@/lib/i18n";
import { INFO_COPY } from "@/lib/copy/info";
import { categoryLabel } from "@/lib/copy/home";

export const Route = createFileRoute("/categories")({
  head: () => ({ meta: [{ title: "Categories — REVERS CANADA" }] }),
  component: CategoriesPage,
});

function CategoriesPage() {
  const { uiLang } = useI18n();
  const c = INFO_COPY[uiLang].categories;
  return (
    <div className="mx-auto max-w-7xl px-4 py-12" lang={uiLang}>
      <h1 className="text-3xl font-bold">{c.title}</h1>
      <p className="mt-1 text-muted-foreground">{c.sub}</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {Object.entries(CATEGORY_META).map(([name, m]) => {
          const label = categoryLabel(name, uiLang, m.description);
          return (
            <Link key={name} to="/browse" search={{ category: name } as never}
              className="rounded-xl border p-6 transition hover:border-primary hover:shadow">
              <div className="text-4xl">{m.emoji}</div>
              <div className="mt-3 text-lg font-semibold">{label.name}</div>
              <div className="text-sm text-muted-foreground">{label.description}</div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
