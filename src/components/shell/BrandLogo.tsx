/** Logo de la maquette : l'icône de Bado puis « vibeboarding » en Unbounded. */
export function BrandLogo() {
  return (
    <div className="flex items-center gap-2.5 px-2">
      {/* eslint-disable-next-line @next/next/no-img-element -- petit SVG statique de /public */}
      <img src="/bado/bado-icon.svg" alt="" width={30} height={30} className="size-[30px] shrink-0 rounded-[9px]" />
      <span className="font-heading text-[17px] font-bold tracking-[-0.01em]">vibeboarding</span>
    </div>
  );
}
