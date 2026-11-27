"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

/** Opens the phone's share sheet; on desktop it copies the link instead. */
export function ShareButton({
  url,
  title,
  label,
  copiedLabel,
  className = "",
}: {
  url: string;
  title: string;
  label: string;
  copiedLabel: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function onShare() {
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // the user closed the share sheet
    }
  }

  return (
    <button type="button" onClick={onShare} className={className}>
      {copied ? <Check className="size-5" aria-hidden /> : <Share2 className="size-5" aria-hidden />}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}
