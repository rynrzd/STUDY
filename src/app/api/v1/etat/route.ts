import { NextResponse } from "next/server";
import { secretTacheValide } from "@/lib/secret-tache";
import { etatFile, etatPublic, SEUIL_RETARD_MINUTES } from "@/lib/supervision";

export const dynamic = "force-dynamic";

const ENTETES = { "cache-control": "no-store", "x-content-type-options": "nosniff" };

export async function GET(requete: Request) {
  if (!secretTacheValide(requete.headers.get("authorization"))) {
    const ok = await etatPublic();
    return NextResponse.json({ etat: ok ? "ok" : "degrade" }, { status: ok ? 200 : 503, headers: ENTETES });
  }

  const file = await etatFile();
  if (!("enRetard" in file)) {
    const detail = file.etat === "lecture_file_impossible" ? { detail: file.etat } : {};
    return NextResponse.json({ etat: "degrade", ...detail }, { status: 503, headers: ENTETES });
  }
  return NextResponse.json({
    etat: file.etat,
    travaux_en_retard: file.enRetard,
    travaux_echoues_24h: file.echecs24h,
    seuil_retard_minutes: SEUIL_RETARD_MINUTES,
  }, { status: file.etat === "file_en_retard" ? 503 : 200, headers: ENTETES });
}
