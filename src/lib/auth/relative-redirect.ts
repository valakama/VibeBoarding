// Redirection avec un en-tête `Location` relatif (#101). En image Docker, `request.url`
// porte `0.0.0.0:3000` et non l'hôte public : un chemin relatif suit l'hôte du navigateur.
import { NextResponse } from "next/server";

function isInternalPath(path: string): boolean {
  return path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/\\");
}

export function relativeRedirect(path: string, status = 307): NextResponse {
  if (!isInternalPath(path)) throw new Error(`Redirection refusée : chemin non interne (${path}).`);
  return new NextResponse(null, { status, headers: { location: path } });
}
