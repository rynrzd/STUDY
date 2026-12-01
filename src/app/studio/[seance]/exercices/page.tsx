import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Etiquette, Panneau } from "@/components/study/ui";
import { OngletsSeance } from "@/components/studio/OngletsSeance";
import { jetonAccesDe, sessionCourante } from "@/lib/session-serveur";
import { blocsDeLaSeance, seance as lireSeance } from "@/lib/studio";
import { clientUtilisateur } from "@/lib/supabase-serveur";
import { revision } from "@/lib/studio-documents";
import { texteDuBloc } from "@/lib/document-cours";
import { proposerExercicesDepuisCours, type PassagePourExercice } from "@/lib/revision/propositions-depuis-cours";
import { archiverExercice, publierVersion } from "./actions";
import { FormulaireExercice } from "./FormulaireExercice";

export const metadata = { title: "Exercices de la séance" };
export const dynamic = "force-dynamic";

/**
 * E21 (exercices) — la banque versionnée d'une séance. Les élèves ne voient
 * que la dernière version publiée ; la correction reste dans sa table.
 */
export default async function PageExercicesStudio({ params, searchParams }: { params: Promise<{ seance: string }>; searchParams: Promise<{ version?: string; lot?: string; devoir?: string }> }) {
  const personne = await sessionCourante();
  if (personne === null) redirect("/connexion");
  if (!personne.roles.includes("professeur")) redirect("/app");
  const jeton = await jetonAccesDe(personne);
  if (jeton === null) redirect("/connexion");
  const { seance: id } = await params;
  const { version: base, lot: numeroLot, devoir: devoirId } = await searchParams;
  const s = await lireSeance(jeton, id);
  if (s === null) notFound();
  const client = clientUtilisateur(jeton);
  const [exercices, notions, agregats, contenu, blocs, devoirCible, espace] = await Promise.all([
    client
      .from("exercices")
      .select("id, notion_id, archived_at, exercice_versions(id, version, kind, enonce, choix, published_at)")
      .eq("lesson_id", id)
      .is("archived_at", null)
      .order("created_at"),
    client.from("notions").select("id, label").eq("teaching_space_id", s.teaching_space_id).is("archived_at", null).order("label"),
    client.rpc("revision_agregats", { p_espace: s.teaching_space_id }),
    client.from("lessons").select("content_version_id").eq("id", id).maybeSingle(),
    blocsDeLaSeance(jeton, id),
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu.test(devoirId ?? "")
      ? client.from("assignments").select("id, title, instructions, lesson_id, teaching_space_id, revision_notions")
          .eq("id", devoirId!).eq("lesson_id", id).eq("teaching_space_id", s.teaching_space_id).maybeSingle()
      : Promise.resolve({ data: null }),
    client.from("teaching_spaces").select("subjects(label)").eq("id", s.teaching_space_id).maybeSingle(),
  ]);
  const versionDocument = contenu.data?.content_version_id
    ? await revision(jeton, contenu.data.content_version_id)
    : null;
  const passages: PassagePourExercice[] = [
    ...(devoirCible.data ? [{
      texte: [devoirCible.data.title, typeof devoirCible.data.instructions === "object" && devoirCible.data.instructions !== null && "consigne" in devoirCible.data.instructions && typeof devoirCible.data.instructions.consigne === "string" ? devoirCible.data.instructions.consigne : ""]
        .filter(Boolean).join("\n"),
      titre: `Devoir : ${devoirCible.data.title}`,
      origine: "consigne du professeur",
    }] : []),
    ...(versionDocument?.document.blocs ?? [])
      .filter((bloc) => bloc.type !== "image" && bloc.type !== "brut")
      .map((bloc, index) => ({
        texte: texteDuBloc(bloc),
        titre: versionDocument?.document.titre ?? s.title,
        origine: bloc.origine?.page ? `page ${bloc.origine.page}` : `passage ${index + 1}`,
      })),
    ...blocs.filter((bloc) => bloc.kind === "texte").map((bloc) => ({
      texte: [bloc.contenu.titre, bloc.contenu.texte, bloc.contenu.consigne]
        .filter((texte): texte is string => typeof texte === "string" && texte.trim().length > 0).join("\n"),
      titre: s.title,
      origine: `bloc ${bloc.position + 1}`,
    })),
  ];
  const lot = /^\d{1,4}$/u.test(numeroLot ?? "") ? Math.min(9_999, Number(numeroLot)) : 0;
  const matiereBrute: unknown = espace.data?.subjects;
  const matiere = Array.isArray(matiereBrute)
    ? typeof matiereBrute[0]?.label === "string" ? matiereBrute[0].label : ""
    : matiereBrute && typeof matiereBrute === "object" && "label" in matiereBrute && typeof matiereBrute.label === "string"
      ? matiereBrute.label : "";
  const propositions = proposerExercicesDepuisCours(passages, { lot, limite: 12, matiere });
  const liste = (exercices.data ?? []) as {
    id: string;
    notion_id: string | null;
    exercice_versions: { id: string; version: number; kind: string; enonce: string; choix: string[] | null; published_at: string | null }[];
  }[];
  const lesNotions = (notions.data ?? []) as { id: string; label: string }[];
  const versionBase = base ? liste.flatMap((e) => e.exercice_versions.map((v) => ({ e, v }))).find((x) => x.v.id === base) : undefined;

  return (
    <>
      <OngletsSeance seance={id} titre={s.title} actif="exercices" />
      <div className="mb-5 rounded-[var(--radius-carte)] bg-[color:var(--color-rose-clair)] px-5 py-4">
        <h2 className="m-0 text-lg font-bold">Des exercices auxquels les élèves peuvent répondre</h2>
        <p className="m-0 mt-1 text-[length:var(--text-tableau)] text-[color:var(--color-encre-faible)]">
          Pars d&apos;un passage de ton cours ou écris ta propre question. Les propositions restent en brouillon tant que tu ne les as pas relues et publiées.
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="order-2 grid min-w-0 content-start gap-4 lg:order-1">
          <h2 className="m-0 text-lg font-bold">Exercices déjà créés ({liste.length})</h2>
          {liste.length === 0 ? <p className="panneau m-0">Pas encore d&apos;exercice. Crée le premier juste au-dessus : tu pourras le tester avant publication.</p> : null}
          {liste.map((e) => {
            const versions = [...e.exercice_versions].sort((a, b) => b.version - a.version);
            const derniere = versions[0];
            const publiee = versions.find((v) => v.published_at);
            return (
              <section key={e.id} className="panneau">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <Etiquette>{derniere?.kind === "qcm" ? "QCM" : derniere?.kind === "numerique" ? "Numérique" : "Rédigé"}</Etiquette>
                  {publiee ? <Etiquette ton="succes">Publiée : v{publiee.version}</Etiquette> : <Etiquette ton="attention">Brouillon</Etiquette>}
                  {e.notion_id ? <span className="meta">{lesNotions.find((n) => n.id === e.notion_id)?.label}</span> : null}
                </div>
                <p className="m-0">{derniere?.enonce}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {derniere && !derniere.published_at ? (
                    <form action={publierVersion}>
                      <input type="hidden" name="version" value={derniere.id} />
                      <input type="hidden" name="seance" value={id} />
                      <button type="submit" className="bouton bouton-primaire bouton-compact">
                        Publier v{derniere.version}
                      </button>
                    </form>
                  ) : null}
                  {derniere ? (
                    <Link href={`/studio/${id}/exercices?version=${derniere.id}`} className="bouton bouton-secondaire bouton-compact">
                      Nouvelle version
                    </Link>
                  ) : null}
                  <form action={archiverExercice}>
                    <input type="hidden" name="exercice" value={e.id} />
                    <input type="hidden" name="seance" value={id} />
                    <button type="submit" className="bouton bouton-discret bouton-compact">
                      Retirer
                    </button>
                  </form>
                </div>
                <p className="meta m-0 mt-2">{versions.length} version{versions.length > 1 ? "s" : ""} ; les tentatives passées gardent la version sur laquelle elles portaient.</p>
              </section>
            );
          })}
          <Panneau titre="Notions à revoir dans ce cours">
            <ul className="m-0 grid list-none gap-1 p-0">
              {((agregats.data ?? []) as { notion_id: string; notion: string; a_revoir: number | null; masque: boolean }[]).map((a) => (
                <li key={a.notion_id} className="flex justify-between gap-2">
                  <span>{a.notion}</span>
                  <span className="meta">{a.masque ? "moins de 5 élèves — non affiché" : `${a.a_revoir} élèves`}</span>
                </li>
              ))}
            </ul>
            <p className="meta m-0 mt-3">Agrégats seulement, masqués sous cinq personnes. Le détail individuel reste privé.</p>
          </Panneau>
        </div>
        <div id="creer-exercice" className="order-1 min-w-0 scroll-mt-24 lg:order-2">
          <Panneau titre={versionBase ? `Nouvelle version (après v${versionBase.v.version})` : "Créer un exercice interactif"} as="aside">
            <FormulaireExercice
              seance={id}
              notions={lesNotions}
              propositions={versionBase ? [] : propositions.propositions}
              lot={lot}
              passagesLus={propositions.passagesLus}
              capacite={propositions.capacite}
              relationsReconnues={propositions.relationsReconnues}
              devoir={devoirCible.data?.id ?? null}
              notionParDefaut={devoirCible.data?.revision_notions?.length === 1 ? devoirCible.data.revision_notions[0] : null}
              base={versionBase ? { exercice: versionBase.e.id, kind: versionBase.v.kind, enonce: versionBase.v.enonce, choix: versionBase.v.choix ?? [], notion: versionBase.e.notion_id } : undefined}
            />
          </Panneau>
        </div>
      </div>
    </>
  );
}
