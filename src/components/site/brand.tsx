import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export function LogoMark({ color = "currentColor", className = "" }: { color?: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <g stroke={color} strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7">
        <path d="M16 60A39 39 0 0 1 77 17" />
        <path d="M16 60A39 39 0 0 0 72 91" />
        <path d="M22 51c4-18 17-28 28-30-2 14-10 26-28 30Z" />
        <path d="M25 42c10-21 26-31 38-32-7 14-19 27-38 32Z" />
        <path d="M29 36c13-13 30-19 43-17-12 11-27 18-43 17Z" />
        <path d="M50 72c-9-11-17-18-17-27 8 3 14 9 17 17 3-8 9-14 17-17 0 9-8 16-17 27Z" />
        <path d="M50 73c-13-4-23-12-27-23 13 0 23 7 27 23Z" />
        <path d="M50 73c13-4 23-12 27-23-13 0-23 7-27 23Z" />
        <path d="M50 74c-9 5-12 13-9 20 5-4 8-10 9-20Z" />
        <path d="M50 74c9 5 12 13 9 20-5-4-8-10-9-20Z" />
        <path d="M50 65v23" />
        <circle cx="78" cy="79" r="1.3" fill={color} stroke="none" />
        <circle cx="83" cy="73" r="1.3" fill={color} stroke="none" />
        <circle cx="87" cy="67" r="1.3" fill={color} stroke="none" />
      </g>
    </svg>
  );
}

export function Logo({ inverse = false, compact = false }: { inverse?: boolean; compact?: boolean }) {
  return (
    <span className={`brand-lockup${inverse ? " brand-lockup-inverse" : ""}`}>
      <LogoMark className="brand-mark" />
      {!compact && <span className="brand-name">Rotin <span>Amis</span></span>}
    </span>
  );
}

export function LeafEyebrow({ children, inverse = false }: { children: ReactNode; inverse?: boolean }) {
  return (
    <p className={`leaf-eyebrow${inverse ? " leaf-eyebrow-inverse" : ""}`}>
      <span className="leaf-ornament" aria-hidden="true">⌁</span>{children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  accent,
  description,
  inverse = false,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  description?: string;
  inverse?: boolean;
}) {
  return (
    <div className={`section-heading${inverse ? " section-heading-inverse" : ""}`}>
      <LeafEyebrow inverse={inverse}>{eyebrow}</LeafEyebrow>
      <h2>{title}{accent && <> <em>{accent}</em></>}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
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