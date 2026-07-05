import { motion } from "framer-motion";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";

interface Props {
  src?: string;
  alt: string;
  index?: number;
  onClick?: () => void;
  eager?: boolean;
}

/**
 * Luxury image with soft skeleton, slow ken-burns reveal on view,
 * and gentle zoom on hover. Used inside masonry columns.
 */
export function LuxuryImage({ src, alt, index = 0, onClick, eager }: Props) {
  const [loaded, setLoaded] = useState(false);

  const inner = (
    <div className="group relative block w-full overflow-hidden border border-border bg-surface">
      {/* Skeleton */}
      <div
        aria-hidden
        className={`absolute inset-0 transition-opacity duration-700 ${loaded ? "opacity-0" : "opacity-100"}`}
        style={{
          background:
            "linear-gradient(110deg, rgba(255,255,255,0.02) 20%, rgba(212,175,55,0.05) 40%, rgba(255,255,255,0.02) 60%)",
          backgroundSize: "200% 100%",
          animation: "shimmer 3.5s linear infinite",
        }}
      />

      {src ? (
        <motion.img
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onLoad={() => setLoaded(true)}
          initial={{ opacity: 0, scale: 1.08 }}
          whileInView={{ opacity: loaded ? 1 : 0, scale: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 1.4, delay: (index % 6) * 0.04, ease: [0.22, 1, 0.36, 1] }}
          className="block w-full transition-transform duration-[1600ms] ease-out group-hover:scale-[1.06]"
          style={{ opacity: loaded ? undefined : 0 }}
        />
      ) : (
        <div className="flex aspect-[3/4] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 rotate-45 border border-gold/30" />
            <p className="mt-4 font-button text-[10px] tracking-[0.3em] text-muted-foreground">Coming soon</p>
          </div>
        </div>
      )}

      {/* Elegant hover overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/70 via-background/10 to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
      <div className="pointer-events-none absolute inset-2 border border-gold/0 transition-colors duration-700 group-hover:border-gold/30" />

      {/* Hover chip */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between p-4 opacity-0 transition-all duration-500 translate-y-2 group-hover:translate-y-0 group-hover:opacity-100">
        <span className="font-button text-[10px] tracking-[0.35em] text-gold">VIEW DESIGN</span>
        <span className="flex h-9 w-9 items-center justify-center border border-gold/60 bg-background/60 text-gold backdrop-blur-md">
          <ArrowUpRight size={14} />
        </span>
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="block w-full cursor-pointer text-left">
        {inner}
      </button>
    );
  }
  return inner;
}
