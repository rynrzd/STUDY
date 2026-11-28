import type { Metadata } from "next";
import { pagePublique } from "@/lib/metadonnees";
import { AccueilImmersif } from "./AccueilImmersif";

export const metadata: Metadata = pagePublique({
  chemin: "/",
  titre: "Tu veux travailler quoi aujourd’hui ?",
  description: "Essaie un exercice en maths, français, physique-chimie, STI2D ou dans une autre matière du lycée. Retrouve tes cours et devoirs sur AvecStudy.",
});

export default function Accueil() {
  return <AccueilImmersif />;
}
