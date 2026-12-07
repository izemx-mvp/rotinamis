import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

import logoFullUrl from "@/assets/brand/logo-gold.webp";
import logoMarkUrl from "@/assets/brand/logo-mark-gold.webp";

/**
 * The Rotin Amis lotus mark, taken from the official logo (src/assets/brand/).
 * Rendered as a CSS mask so it inherits `currentColor`: gold on night, honey on cream.
 */
export function LogoMark({
  color,
  className = "",
}: {
  color?: string;
  className?: string;
}) {
  return (
    <span
      className={`logo-mask logo-mask-mark ${className}`}
      style={{ ["--logo-src" as string]: `url(${logoMarkUrl})`, ...(color ? { color } : {}) }}
      aria-hidden="true"
    />
  );
}

/** Full stacked logo (mark + "ROTIN AMIS"), as drawn by the brand. */
export function LogoFull({ className = "", label = "Rotin Amis" }: { className?: string; label?: string }) {
  return (
    <span
      role="img"
      aria-label={label}
      className={`logo-mask logo-mask-full ${className}`}
      style={{ ["--logo-src" as string]: `url(${logoFullUrl})` }}
    />
  );
}

/** Horizontal lockup used in the header: lotus mark + wordmark set like the logo. */
export function Logo({
  inverse = false,
  compact = false,
}: {
  inverse?: boolean;
  compact?: boolean;
}) {
  return (
    <span className={`brand-lockup${inverse ? " brand-lockup-inverse" : ""}`}>
      <LogoMark className="brand-mark" />
      {!compact && (
        <span className="brand-name" aria-label="Rotin Amis">
          <span className="brand-name-top">Rotin</span>
          <span className="brand-name-bottom">Amis</span>
        </span>
      )}
    </span>
  );
}

export function LeafEyebrow({
  children,
  inverse = false,
}: {
  children: ReactNode;
  inverse?: boolean;
}) {
  return (
    <p className={`leaf-eyebrow${inverse ? " leaf-eyebrow-inverse" : ""}`}>
      <span className="leaf-ornament" aria-hidden="true">
        ⌁
      </span>
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  accent,
  description,
  inverse = false,
  center = false,
  as: Tag = "h2",
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  description?: string;
  inverse?: boolean;
  center?: boolean;
  as?: "h1" | "h2";
}) {
  return (
    <div
      className={`section-heading${inverse ? " section-heading-inverse" : ""}${center ? " section-heading-center" : ""}`}
    >
      <LeafEyebrow inverse={inverse}>{eyebrow}</LeafEyebrow>
      <Tag>
        {title}
        {accent && (
          <>
            {" "}
            <em>{accent}</em>
          </>
        )}
      </Tag>
      {description && <p>{description}</p>}
    </div>
  );
}

export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: reduceMotion ? 0 : 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function ArcDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`arc-divider ${className}`} aria-hidden="true">
      <svg viewBox="0 0 180 34" fill="none">
        <path className="arc-line" d="M2 23C55 5 104 8 156 19" pathLength="1" />
        <circle cx="165" cy="18" r="2" />
        <circle cx="172" cy="15" r="2" />
        <circle cx="178" cy="11" r="2" />
      </svg>
    </div>
  );
}

/** Large gold arc with three dots, drawn beside the home H1. */
export function HeroArc({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 320 200" fill="none" aria-hidden="true">
      <path
        d="M10 190C40 80 140 18 262 22"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        pathLength="1"
        className="arc-line"
        style={{ strokeDasharray: 1, animation: "draw-arc 2.2s cubic-bezier(0.22,1,0.36,1) both" }}
      />
      <circle cx="281" cy="25" r="2.6" fill="currentColor" />
      <circle cx="297" cy="30" r="2.6" fill="currentColor" />
      <circle cx="312" cy="37" r="2.6" fill="currentColor" />
    </svg>
  );
}

export function WhatsAppIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.44-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.01-1.04 2.47 0 1.46 1.06 2.87 1.21 3.07.15.2 2.09 3.2 5.07 4.48.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.56.93.95-3.47-.22-.36a9.38 9.38 0 0 1-1.44-5.01c0-5.19 4.23-9.42 9.43-9.42 2.52 0 4.88.98 6.66 2.77a9.36 9.36 0 0 1 2.76 6.66c0 5.2-4.23 9.42-9.43 9.42m8.02-17.44A11.27 11.27 0 0 0 12.05.75C5.8.75.72 5.83.72 12.08c0 2 .52 3.95 1.52 5.66L.62 23.25l5.64-1.48a11.3 11.3 0 0 0 5.79 1.47h.01c6.24 0 11.33-5.08 11.33-11.33 0-3.03-1.18-5.87-3.32-8.01" />
    </svg>
  );
}

export function InstagramIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}
