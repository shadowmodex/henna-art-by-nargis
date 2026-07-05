import type { ReactNode } from "react";

/**
 * Pure CSS-columns masonry — no JS layout, perfectly responsive.
 * Children should have `break-inside: avoid` (default in most browsers
 * with our block children) and be self-sizing (auto height images).
 */
export function Masonry({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`[column-fill:_balance] columns-1 gap-4 sm:columns-2 md:gap-6 lg:columns-3 xl:columns-4 ${className}`}
    >
      {children}
    </div>
  );
}

export function MasonryItem({ children }: { children: ReactNode }) {
  return <div className="mb-4 break-inside-avoid md:mb-6">{children}</div>;
}
