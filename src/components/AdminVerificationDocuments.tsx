import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  listAdminVerificationDocuments,
  previewAdminVerificationDocument,
  reviewVerificationDocument,
} from "@/lib/verification.functions";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type DocumentReview = {
  id: string;
  file_name: string | null;
  document_type: string | null;
  mime_type: string | null;
  file_size: number | null;
  status: string | null;
  created_at: string;
};

export function AdminVerificationDocuments({
  requestId, requestStatus,
}: {
  requestId: string;
  requestStatus: string;
}) {
  const list = useServerFn(listAdminVerificationDocuments);
  const preview = useServerFn(previewAdminVerificationDocument);
  const review = useServerFn(reviewVerificationDocument);
  const [documents, setDocuments] = useState<DocumentReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [previewLink, setPreviewLink] = useState<{ id: string; url: string } | null>(null);

  async function refresh() {
    try {
      const response = await list({ data: { request_id: requestId } });
      if ("error" in response && response.error) {
        toast.error(response.error);
        setDocuments([]);
      } else {
        setDocuments((response.rows ?? []) as DocumentReview[]);
      }
    } catch {
      toast.error("Unable to load private verification evidence");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void refresh(); }, [requestId]);

  async function openEvidence(id: string) {
    setBusy(id);
    setPreviewLink(null);
    try {
      const response = await preview({ data: { id } });
      if (!response.ok) toast.error(response.error);
      else setPreviewLink({ id, url: response.url });
    } catch {
      toast.error("Document preview unavailable");
    } finally {
      setBusy(null);
    }
  }

  async function decide(id: string, status: "approved" | "rejected") {
    setBusy(id);
    try {
      const response = await review({ data: { id, status } });
      if (!response.ok) toast.error(response.error);
      else {
        toast.success(`Document ${status}`);
        await refresh();
      }
    } catch {
      toast.error("Unable to record document review");
    } finally {
      setBusy(null);
    }
  }

  const reviewable = requestStatus === "pending" || requestStatus === "needs_more_info";
  return (
    <section className="mt-4 border-t pt-3" aria-label="Private verification evidence">
      <h3 className="text-sm font-semibold">Private supporting documents</h3>
      <p className="mt-1 text-xs text-muted-foreground">
        Examine each document before approving the verification. Preview links expire after 60 seconds.
      </p>
      {loading ? <p className="mt-2 text-xs text-muted-foreground">Loading documents…</p>
        : documents.length === 0 ? <p className="mt-2 text-xs text-muted-foreground">No evidence uploaded — do not approve.</p>
        : (
          <div className="mt-3 space-y-3">
            {documents.map((doc) => (
              <div className="rounded-md border p-2 text-xs" key={doc.id}>
                <div className="break-words font-medium">{doc.file_name || "Unnamed document"}</div>
                <div className="text-muted-foreground">{doc.document_type || "Document"} · {doc.status || "pending"} · {doc.file_size ? Math.round(doc.file_size / 1024) + " KB" : "Size unknown"}</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" disabled={busy !== null} onClick={() => openEvidence(doc.id)}>
                    Inspect
                  </Button>
                  {reviewable && (
                    <>
                      <Button size="sm" variant="outline" disabled={busy !== null} onClick={() => decide(doc.id, "approved")}>Approve evidence</Button>
                      <Button size="sm" variant="outline" disabled={busy !== null} onClick={() => decide(doc.id, "rejected")}>Reject evidence</Button>
                    </>
                  )}
                </div>
                {previewLink?.id === doc.id && (
                  <a href={previewLink.url} target="_blank" rel="noopener noreferrer"
                    className="mt-2 inline-block text-primary underline">
                    Open secured preview (60 seconds)
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
    </section>
  );
}
