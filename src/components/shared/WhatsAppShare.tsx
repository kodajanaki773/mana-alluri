import { MessageCircle } from "lucide-react";

export function WhatsAppShare({ title, text, url }: { title: string; text?: string; url?: string }) {
  const shareText = [title, text, url ?? window.location.href].filter(Boolean).join("\n");
  const href = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;

  return (
    <a className="whatsapp-share" href={href} target="_blank" rel="noreferrer">
      <MessageCircle aria-hidden="true" />
      <span>Share on WhatsApp (వాట్సాప్‌లో షేర్ చేయండి)</span>
    </a>
  );
}
