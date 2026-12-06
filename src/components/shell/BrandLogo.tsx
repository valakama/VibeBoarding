import { cn } from "@/lib/utils";

const ICON_SIZES = {
  sm: { px: 22, imgClass: "size-[22px] rounded-[7px]", textClass: "text-sm", gapClass: "gap-2" },
  md: { px: 30, imgClass: "size-[30px] rounded-[9px]", textClass: "text-[17px]", gapClass: "gap-2.5 px-2" },
  lg: { px: 36, imgClass: "size-9 rounded-[11px]", textClass: "text-[20px]", gapClass: "gap-3" },
} as const;

export type BrandLogoProps = {
  size?: keyof typeof ICON_SIZES;
  className?: string;
};

/** Logo unifié de Viboarding : icône de Bado et mot-symbole « viboarding » en Unbounded. */
export function BrandLogo({ size = "md", className }: BrandLogoProps) {
  const { px, imgClass, textClass, gapClass } = ICON_SIZES[size];
  return (
    <span className={cn("inline-flex items-center text-foreground", gapClass, className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- petit SVG statique de /public */}
      <img
        src="/bado/bado-icon.svg"
        alt=""
        width={px}
        height={px}
        className={cn("shrink-0", imgClass)}
      />
      <span className={cn("font-heading leading-none font-bold tracking-[-0.02em]", textClass)}>
        viboarding
      </span>
    </span>
  );
}
