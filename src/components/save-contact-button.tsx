"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Download, UserPlus } from "lucide-react";

/**
 * "Save contact" downloads the .vcf file.
 * iPhone opens it straight in a "New contact" sheet. Android browsers can only download it,
 * so on Android we show a short hint on how to open the file.
 */
export function SaveContactButton({
  href,
  label,
  hint,
  className = "",
  style,
  hintClassName = "",
}: {
  href: string;
  label: string;
  hint: string;
  className?: string;
  style?: CSSProperties;
  hintClassName?: string;
}) {
  const [showHint, setShowHint] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function onClick() {
    if (!/Android/i.test(navigator.userAgent)) return;
    timers.current.forEach(clearTimeout);
    timers.current = [
      window.setTimeout(() => setShowHint(true), 800),
      window.setTimeout(() => setShowHint(false), 15000),
    ];
  }

  return (
    <>
      <a href={href} onClick={onClick} className={className} style={style}>
        <UserPlus className="size-5" aria-hidden />
        {label}
      </a>
      <p aria-live="polite" className={showHint ? hintClassName : "sr-only"}>
        {showHint && (
          <>
            <Download className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>{hint}</span>
          </>
        )}
      </p>
    </>
  );
}
