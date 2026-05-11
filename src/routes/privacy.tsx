import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "Privacy — REVERS CANADA" }] }),
  component: () => (
    <div className="mx-auto max-w-3xl px-4 py-16 prose prose-slate">
      <h1>Privacy Policy</h1>
      <p>REVERS CANADA respects your privacy. This is a placeholder document compliant with PIPEDA principles. Replace with reviewed legal copy before public launch.</p>
      <h2>Data we collect</h2><p>Account info, donation history, and basic analytics.</p>
      <h2>How we use it</h2><p>To run the platform, process payments, and prevent fraud.</p>
      <h2>Your rights</h2><p>Access, correct, or delete your data by contacting support.</p>
    </div>
  ),
});
