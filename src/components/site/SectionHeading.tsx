import type { ReactNode } from "react";
import { Reveal } from "./Reveal";
import { GoldDivider } from "./GoldDivider";

export function SectionHeading({
  eyebrow,
  title,
  align = "center",
  children,
}: { eyebrow?: string; title: ReactNode; align?: "left" | "center"; children?: ReactNode }) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow ? <Reveal><p className="eyebrow">{eyebrow}</p></Reveal> : null}
      <Reveal delay={0.05}>
        <h2 className="mt-5 font-display text-4xl leading-[1.05] text-foreground md:text-5xl lg:text-6xl">
          {title}
        </h2>
      </Reveal>
      {align === "center" ? <Reveal delay={0.1}><GoldDivider className="mt-6" /></Reveal> : null}
      {children ? <Reveal delay={0.15}><div className="mt-6 text-sm leading-relaxed text-muted-foreground md:text-base">{children}</div></Reveal> : null}
    </div>
  );
}
