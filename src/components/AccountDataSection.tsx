import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useI18n, type UiLang } from "@/lib/i18n";
import { exportMyData, requestAccountDeletion } from "@/lib/privacy.functions";
import { exportFileName } from "@/lib/account-data";

const COPY: Record<UiLang, {
  title: string; exportText: string; exportBtn: string; exportDone: string;
  deleteText: string; notePh: string; deleteBtn: string; confirmBtn: string; cancel: string;
  deleteDone: string; deleteAlready: string; error: string;
}> = {
  fr: {
    title: "Mes renseignements personnels",
    exportText: "Téléchargez une copie des renseignements liés à votre compte : profil, collectes, dons, demandes de versement et de vérification.",
    exportBtn: "Télécharger mes renseignements",
    exportDone: "Fichier téléchargé.",
    deleteText: "Vous pouvez demander la suppression de votre compte. Le responsable de la protection des renseignements personnels traite la demande dans les 30 jours. Les registres de dons et de versements que la loi oblige à garder sont conservés.",
    notePh: "Précision facultative",
    deleteBtn: "Demander la suppression de mon compte",
    confirmBtn: "Confirmer la demande",
    cancel: "Annuler",
    deleteDone: "Demande enregistrée. Nous vous répondrons dans les 30 jours.",
    deleteAlready: "Une demande est déjà en cours de traitement.",
    error: "La demande n'a pas pu être traitée. Réessayez ou utilisez le formulaire de contact.",
  },
  en: {
    title: "My personal information",
    exportText: "Download a copy of the information linked to your account: profile, fundraisers, donations, payout and verification requests.",
    exportBtn: "Download my information",
    exportDone: "File downloaded.",
    deleteText: "You can ask for your account to be deleted. The person in charge of the protection of personal information handles the request within 30 days. Donation and payout records that the law requires us to keep are retained.",
    notePh: "Optional note",
    deleteBtn: "Ask for my account to be deleted",
    confirmBtn: "Confirm the request",
    cancel: "Cancel",
    deleteDone: "Request recorded. We will answer within 30 days.",
    deleteAlready: "A request is already being handled.",
    error: "The request could not be processed. Try again or use the contact form.",
  },
  es: {
    title: "Mis datos personales",
    exportText: "Descargue una copia de los datos vinculados a su cuenta: perfil, colectas, donaciones, solicitudes de pago y de verificación.",
    exportBtn: "Descargar mis datos",
    exportDone: "Archivo descargado.",
    deleteText: "Puede pedir la eliminación de su cuenta. El responsable de la protección de los datos personales tramita la solicitud en un plazo de 30 días. Se conservan los registros de donaciones y pagos que la ley obliga a guardar.",
    notePh: "Nota opcional",
    deleteBtn: "Pedir la eliminación de mi cuenta",
    confirmBtn: "Confirmar la solicitud",
    cancel: "Cancelar",
    deleteDone: "Solicitud registrada. Le responderemos en un plazo de 30 días.",
    deleteAlready: "Ya hay una solicitud en curso.",
    error: "No se pudo tramitar la solicitud. Inténtelo de nuevo o use el formulario de contacto.",
  },
};

export function AccountDataSection() {
  const { uiLang } = useI18n();
  const c = COPY[uiLang];
  const doExport = useServerFn(exportMyData);
  const doDelete = useServerFn(requestAccountDeletion);
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [note, setNote] = useState("");

  async function onExport() {
    setBusy(true);
    try {
      const res = await doExport();
      if (!res.ok) return void toast.error(c.error);
      const blob = new Blob([res.json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = exportFileName();
      a.click();
      URL.revokeObjectURL(url);
      toast.success(c.exportDone);
    } catch {
      toast.error(c.error);
    } finally {
      setBusy(false);
    }
  }

  async function onDelete() {
    setBusy(true);
    try {
      const res = await doDelete({ data: { note } });
      if (!res.ok) return void toast.error(c.error);
      toast.success(res.already ? c.deleteAlready : c.deleteDone);
      setConfirming(false);
      setNote("");
    } catch {
      toast.error(c.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-3" data-account-data>
      <h2 className="text-sm font-semibold uppercase text-muted-foreground">{c.title}</h2>
      <div className="space-y-3 rounded-md border p-3 text-sm">
        <p>{c.exportText}</p>
        <Button type="button" variant="outline" size="sm" disabled={busy} onClick={onExport}>
          {c.exportBtn}
        </Button>
      </div>
      <div className="space-y-3 rounded-md border p-3 text-sm">
        <p>{c.deleteText}</p>
        {confirming ? (
          <div className="space-y-2">
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={1000} rows={3} placeholder={c.notePh} />
            <div className="flex gap-2">
              <Button type="button" variant="destructive" size="sm" disabled={busy} onClick={onDelete}>
                {c.confirmBtn}
              </Button>
              <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={() => setConfirming(false)}>
                {c.cancel}
              </Button>
            </div>
          </div>
        ) : (
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => setConfirming(true)}>
            {c.deleteBtn}
          </Button>
        )}
      </div>
    </section>
  );
}
