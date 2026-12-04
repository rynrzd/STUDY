import { exigerExploitantPourLecture } from "@/lib/garde-exploitation";
import { etatFile, SEUIL_RETARD_MINUTES } from "@/lib/supervision";

export default async function PageSupervision() {
  await exigerExploitantPourLecture();
  const file = await etatFile();
  const disponible = file.etat !== "indisponible";

  return (
    <>
      <h1 className="text-[length:var(--text-h1-app)]">Supervision</h1>
      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="carte p-5">
          <dt className="font-semibold">Base de données</dt>
          <dd className="m-0 mt-2">{disponible ? "Accessible" : "Indisponible"}</dd>
        </div>
        <div className="carte p-5">
          <dt className="font-semibold">Travaux en attente depuis plus de {SEUIL_RETARD_MINUTES} min</dt>
          <dd className="m-0 mt-2">{"enRetard" in file ? file.enRetard : "Mesure indisponible"}</dd>
        </div>
        <div className="carte p-5">
          <dt className="font-semibold">Travaux échoués au cours des dernières 24 h</dt>
          <dd className="m-0 mt-2">{"echecs24h" in file ? file.echecs24h : "Mesure indisponible"}</dd>
        </div>
      </dl>
      <p className="meta mt-6">Mesures actualisées à chaque ouverture de cette page.</p>
    </>
  );
}
