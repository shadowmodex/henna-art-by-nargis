import { motion } from "framer-motion";
import type { ReactNode } from "react";

export function GalleryTile({ src, alt, label, sub, aspect = "4/5", children }: {
  src?: string;
  alt: string;
  label?: string;
  sub?: string;
  aspect?: string;
  children?: ReactNode;
}) {
  return (
    <div className="group relative overflow-hidden border border-border bg-surface" style={{ aspectRatio: aspect }}>
      {src ? (
        <motion.img
          src={src}
          alt={alt}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
          initial={{ scale: 1.08 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ scale: 1.06 }}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 rotate-45 border border-gold/40" />
            <p className="mt-4 eyebrow text-[10px]">Coming soon</p>
          </div>
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/10 to-transparent opacity-70 transition-opacity group-hover:opacity-90" />
      {(label || sub || children) ? (
        <div className="absolute inset-x-0 bottom-0 p-5">
          {label ? <p className="font-display text-xl text-foreground">{label}</p> : null}
          {sub ? <p className="mt-1 font-button text-[10px] text-gold">{sub}</p> : null}
          {children}
        </div>
      ) : null}
    </div>
  );
}
