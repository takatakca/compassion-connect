import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Copy, Facebook, MessageCircle, Mail, Smartphone, QrCode, Share2 } from "lucide-react";
import { toast } from "sonner";

export function ShareButtons({ url, title }: { url: string; title: string }) {
  const enc = encodeURIComponent;
  const fb = `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`;
  const wa = `https://wa.me/?text=${enc(`${title} — ${url}`)}`;
  const mail = `mailto:?subject=${enc(title)}&body=${enc(`${title}\n\n${url}`)}`;
  const sms = `sms:?&body=${enc(`${title} ${url}`)}`;

  async function copy() {
    try { await navigator.clipboard.writeText(url); toast.success("Link copied"); }
    catch { toast.error("Could not copy link"); }
  }
  async function native() {
    if (typeof navigator !== "undefined" && (navigator as any).share) {
      try { await (navigator as any).share({ title, url }); } catch {}
    } else copy();
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" size="sm" onClick={copy}><Copy className="h-4 w-4" /> Copy link</Button>
      <Button asChild variant="outline" size="sm"><a href={fb} target="_blank" rel="noreferrer"><Facebook className="h-4 w-4" /> Facebook</a></Button>
      <Button asChild variant="outline" size="sm"><a href={wa} target="_blank" rel="noreferrer"><MessageCircle className="h-4 w-4" /> WhatsApp</a></Button>
      <Button asChild variant="outline" size="sm"><a href={mail}><Mail className="h-4 w-4" /> Email</a></Button>
      <Button asChild variant="outline" size="sm"><a href={sms}><Smartphone className="h-4 w-4" /> SMS</a></Button>
      <Button variant="outline" size="sm" onClick={native}><Share2 className="h-4 w-4" /> More</Button>
      <Dialog>
        <DialogTrigger asChild><Button variant="outline" size="sm"><QrCode className="h-4 w-4" /> QR</Button></DialogTrigger>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>QR code</DialogTitle></DialogHeader>
          <div className="grid place-items-center p-4">
            <img alt="QR code" className="rounded-md border"
              src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${enc(url)}`} />
            <p className="mt-3 break-all text-center text-xs text-muted-foreground">{url}</p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
