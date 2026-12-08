/**
 * CertificateArt — décor du certificat sur la page de vérification : sceau doré et vagues aux couleurs de la marque.
 * Reprend le dessin du PDF (CertificatePdfGenerator) : mêmes teintes, même composition. Purement décoratif (aria-hidden).
 */
import { useId } from "react";

import { cn } from "@/lib/utils";

const NAVY = "#1A3A5B";
const BLUE = "#2F5F93";
const SKY = "#A9C1DA";
const ORANGE = "#D4380D";

/** Sceau doré à rosace, étoile et ruban. `muted` : en niveaux de gris (certificat révoqué). */
export function CertificateSeal({ className, muted = false }: { className?: string; muted?: boolean }) {
  const id = useId();
  const bumps = Array.from({ length: 28 }, (_, i) => {
    const a = (2 * Math.PI * i) / 28;
    return { x: 60 + 42.2 * Math.cos(a), y: 60 + 42.2 * Math.sin(a) };
  });
  const star = Array.from({ length: 10 }, (_, i) => {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? 21 : 8.8;
    return `${60 + r * Math.cos(a)},${60 - r * Math.sin(a)}`;
  }).join(" ");

  return (
    <svg viewBox="0 0 120 150" aria-hidden="true" focusable="false" className={cn(muted && "grayscale", className)}>
      <defs>
        <radialGradient id={`${id}-gold`} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#F8E39A" />
          <stop offset="1" stopColor="#A8771C" />
        </radialGradient>
        <radialGradient id={`${id}-disc`} cx="40%" cy="30%" r="80%">
          <stop offset="0" stopColor="#F8E39A" />
          <stop offset="1" stopColor="#D9A83A" />
        </radialGradient>
      </defs>
      {/* Rubans */}
      <g transform="translate(46 78) rotate(13)">
        <path d="M-11 0 H11 V58 L0 48 L-11 58 Z" fill={NAVY} />
        <path d="M-11 52 L0 42 L11 52" fill="none" stroke={ORANGE} strokeWidth="1.3" />
      </g>
      <g transform="translate(74 78) rotate(-13)">
        <path d="M-11 0 H11 V58 L0 48 L-11 58 Z" fill={BLUE} />
        <path d="M-11 52 L0 42 L11 52" fill="none" stroke={ORANGE} strokeWidth="1.3" />
      </g>
      {/* Rosace et disque */}
      <g fill={`url(#${id}-gold)`}>
        {bumps.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r="4.6" />)}
        <circle cx="60" cy="60" r="42" />
      </g>
      <circle cx="60" cy="60" r="37" fill="none" stroke="#A8771C" strokeWidth="1" />
      <circle cx="60" cy="60" r="34" fill={`url(#${id}-disc)`} />
      <polygon points={star} transform="translate(0 1.4)" fill="#A8771C" />
      <polygon points={star} fill="#FFEEB0" />
    </svg>
  );
}

/** Bandes en vague ancrées en haut ou en bas de la carte. */
export function CertificateWaves({ position, muted = false, className }: { position: "top" | "bottom"; muted?: boolean; className?: string }) {
  const top = position === "top";
  return (
    <svg
      viewBox="0 0 800 120" preserveAspectRatio="none" aria-hidden="true" focusable="false"
      className={cn("pointer-events-none absolute left-0 w-full", top ? "top-0 h-16 sm:h-20" : "bottom-0 h-16 sm:h-20", muted && "grayscale", className)}
    >
      {top ? (
        <>
          <path d="M0 0 H330 C260 22 200 22 150 62 C95 106 40 112 0 118 Z" fill={SKY} opacity="0.55" />
          <path d="M0 0 H270 C210 18 150 22 108 52 C70 80 30 88 0 90 Z" fill={BLUE} opacity="0.92" />
          <path d="M0 0 H210 C150 12 100 14 62 36 C34 52 14 58 0 60 Z" fill={NAVY} />
        </>
      ) : (
        <>
          <path d="M0 120 V44 C150 84 260 12 440 36 C600 58 700 96 800 66 V120 Z" fill={SKY} opacity="0.5" />
          <path d="M0 120 V66 C160 98 270 34 440 56 C600 78 700 104 800 84 V120 Z" fill={BLUE} opacity="0.9" />
          <path d="M0 120 V88 C160 112 280 62 440 82 C600 102 700 116 800 104 V120 Z" fill={NAVY} />
          <path d="M0 52 C140 82 270 24 440 44 C600 64 700 94 800 72" fill="none" stroke={ORANGE} strokeWidth="1.5" opacity="0.9" />
        </>
      )}
    </svg>
  );
}
