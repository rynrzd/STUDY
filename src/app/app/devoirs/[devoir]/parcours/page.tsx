import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Dumbbell } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { EntrainementAdapte } from "@/components/eleve/EntrainementAdapte";
import { MethodeDeRevision } from "@/components/eleve/MethodeDeRevision";
import { chapitresDuCoursPourDevoir, chapitreDuDevoirActualise } from "@/lib/banque-devoir";
import { coursAvecNiveauxDeBanque } from "@/lib/niveaux-banque-serveur";
import { parcoursPourRessource } from "@/lib/banque-parcours";
import { devoir as lireDevoir } from "@/lib/devoirs";
import { coursDeLEleve, seancesPubliees } from "@/lib/espace-eleve";
import { pagePrivee } from "@/lib/metadonnees";
import { choisirSeancesPourDevoir } from "@/lib/parcours-adaptatif";
import { proposerExercicesDepuisCours } from "@/lib/revision/propositions-depuis-cours";
import { construireMethodePersonnalisee } from "@/lib/revision/methode-personnalisee";
import { jetonAccesDe, sessionCourante } from "@/lib/session-serveur";
import { paragraphesDeLaSeance, seanceDetail, type SeanceDetail } from "@/lib/v6/cours";

export const metadata: Metadata = pagePrivee({ titre: "Comprendre et s'entraîner", description: "Le parcours lié au devoir de la classe." });
export const dynamic = "force-dynamic";

export default async function ParcoursDuDevoir({ params }: { params: Promise<{ devoir: string }> }) {
  const personne = await sessionCourante();
  if (!personne) redirect("/connexion");
  if (personne.activationRequise) redirect("/activation");
  const jeton = await jetonAccesDe(personne);
  if (!jeton) redirect("/connexion");
  const { devoir: id } = await params;
  const [leDevoir, mesCours] = await Promise.all([lireDevoir(jeton, id), coursDeLEleve(jeton)]);
  if (!leDevoir || leDevoir.etat === "brouillon" || leDevoir.etat === "archive") notFound();
  const cours = mesCours.find((c) => c.id === leDevoir.cours);
  if (!cours) notFound();

  const seances = await seancesPubliees(jeton, { cours: cours.id, limite: 100 });
  const correspondantes = choisirSeancesPourDevoir(leDevoir, seances);
  // Second contrôle après lecture : ni séance d'une autre classe ni brouillon.
  const details = (await Promise.all(correspondantes.map((s) => seanceDetail(jeton, s.id))))
    .filter((s): s is SeanceDetail => s !== null && s.etat === "publiee" && s.coursId === cours.id);
  const passages = details.flatMap((s) => paragraphesDeLaSeance(s)
    .filter((texte) => texte.trim().length >= 20)
    .slice(0, 20)
    .map((texte) => ({ texte: texte.slice(0, 12_000), titre: s.titre, origine: `Séance du professeur` })));
  // Un devoir peut être publié sans aucune leçon. Si sa consigne contient une
  // notion exploitable, proposer un entraînement distinct à partir de celle-ci
  // (jamais une correction déguisée du devoir à rendre). Sans source assez
  // précise, ne pas inventer de savoir ou d'exercice corrigé.
  const consigneSuffisante = leDevoir.consigne.trim().length >= 30;
  const passagesConsigne = consigneSuffisante ? [{
    texte: leDevoir.consigne.slice(0, 5_000),
    titre: [leDevoir.chapitreNom, leDevoir.titre].filter(Boolean).join(" · "),
    origine: "Consigne publiée du devoir",
  }] : [];
  const entrainementDepuisConsigne = passages.length === 0;
  const methode = construireMethodePersonnalisee(
    entrainementDepuisConsigne ? passagesConsigne : passages,
    { titre: leDevoir.titre, matiere: cours.matiere },
  );
  const exercices = proposerExercicesDepuisCours(
    entrainementDepuisConsigne ? passagesConsigne : passages,
    { matiere: cours.matiere, limite: 8 },
  ).propositions;

  const [coursBanque] = await coursAvecNiveauxDeBanque(jeton, [cours]);
  const contexteCours = coursBanque ?? cours;
  const banqueId = chapitreDuDevoirActualise(contexteCours, leDevoir.banqueId ?? null, {
    chapitre: leDevoir.chapitreNom ?? "", titre: leDevoir.titre, consigne: leDevoir.consigne,
  });
  const ressourcesAutorisees = chapitresDuCoursPourDevoir(contexteCours);
  const ressource = ressourcesAutorisees.find((r) => r.id === banqueId);
  const banque = ressource ? parcoursPourRessource(ressource.id) : null;
  const contexteBanque = `cours=${encodeURIComponent(cours.id)}`;

  return (
    <article className="mx-auto max-w-[800px] pb-16">
      <nav className="mb-6" aria-label="Retour au devoir">
        <Link href={`/app/devoirs/${id}`} className="lien-fleche"><span aria-hidden="true">←</span> Retour au devoir</Link>
      </nav>
      <p className="mb-2 text-sm font-bold text-[color:var(--color-accent)]">{cours.matiere} · {cours.classe}</p>
      <h1 className="mb-3 text-3xl font-bold tracking-tight">Réviser pour « {leDevoir.titre} »</h1>
      {leDevoir.chapitreNom ? <p className="mt-0 text-[color:var(--color-encre-faible)]">Chapitre indiqué par ton professeur : <strong>{leDevoir.chapitreNom}</strong></p> : null}
      <p className="mb-8 text-sm leading-6 text-[color:var(--color-encre-faible)]">
        Ce parcours recherche les leçons déjà publiées dans <strong>ton cours</strong>, puis prépare des questions à partir de leur contenu lisible. Si aucun texte de leçon n&apos;est exploitable, il utilise uniquement les informations présentes dans la consigne. Il ne modifie pas le devoir à rendre.
      </p>

      <section aria-labelledby="comprendre-devoir" className="mb-8">
        <h2 id="comprendre-devoir" className="mb-4 flex items-center gap-2 text-xl font-bold"><BookOpen size={22} aria-hidden="true" /> Comprendre</h2>
        <MethodeDeRevision methode={methode} />
        {details.length ? <div className="grid gap-4">
          {details.map((seance) => {
            const extraits = paragraphesDeLaSeance(seance).filter((texte) => texte.trim().length >= 20).slice(0, 3);
            return <section key={seance.id} className="rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5 sm:p-6">
              <p className="mt-0 text-xs font-semibold uppercase tracking-wide text-[color:var(--color-accent)]">Leçon publiée par ton professeur</p>
              <h3 className="mb-3 text-lg font-semibold">{seance.titre}</h3>
              {extraits.map((extrait, i) => <p key={i} className="my-2 whitespace-pre-wrap text-sm leading-7">{extrait.slice(0, 800)}{extrait.length > 800 ? "…" : ""}</p>)}
              {extraits.length === 0 ? <p className="my-3 text-sm leading-6 text-[color:var(--color-encre-faible)]">Ce support est publié, mais aucun passage en texte lisible n’a été retrouvé pour créer un exercice automatiquement. Ouvre la leçon pour consulter ses documents ; si le support est une image ou un PDF scanné, demande à ton professeur une version avec du texte.</p> : null}
              <Link href={`/app/seances/${seance.id}`} className="bouton bouton-secondaire mt-3">Lire toute la leçon</Link>
            </section>;
          })}
        </div> : null}
        {banque ? <div className="mt-4 rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface-douce)] p-5 sm:p-6">
          <p className="mt-0 text-xs font-semibold uppercase tracking-wide text-[color:var(--color-accent)]">Complément AvecStudy · {ressource?.matiere}</p>
          <h3 className="mb-2 text-lg font-semibold">{ressource?.titre}</h3>
          <p className="mt-0 text-sm leading-6">Une leçon et ses exemples sur le même sujet, distincts du cours de ton professeur.</p>
          <Link href={`/app/banque/chapitres/${banque.ressourceId}?${contexteBanque}`} className="bouton bouton-secondaire">Consulter la leçon complémentaire</Link>
        </div> : null}
        {details.length === 0 && !banque ? <div className="rounded-2xl border border-[color:var(--color-bordure)] p-5">
          <p className="mt-0 font-semibold">Aucune leçon source retrouvée pour le moment.</p>
          <p className="mb-3 text-sm leading-6">Le chapitre peut être librement choisi par ton professeur. Pour éviter d&apos;inventer un cours, AvecStudy attend une leçon publiée ou une ressource vérifiée sur ce sujet. Tu peux demander le support à ton professeur.</p>
          <ol className="mb-4 grid gap-2 pl-5 text-sm leading-6">
            <li>Relis la consigne du devoir et repère les notions à travailler.</li>
            <li>Cherche la notion dans la banque de ta matière ou demande le support au professeur.</li>
            <li>Si un entraînement est disponible plus bas, essaie-le avant de rendre ta propre réponse.</li>
          </ol>
          <Link href={`/app/banque?${contexteBanque}`} className="bouton bouton-secondaire mb-3">Explorer la banque de {cours.matiere}</Link>
          {leDevoir.chapitreNom?.trim() ? <>
            <Link href={`/app/banque?${contexteBanque}&q=${encodeURIComponent(leDevoir.chapitreNom)}`} className="bouton bouton-secondaire">Chercher un document sur ce chapitre</Link>
            <p className="mb-0 mt-2 text-xs leading-5 text-[color:var(--color-encre-faible)]">Ce bouton lance une recherche externe sur les seuls mots du chapitre, jamais sur ta copie ni sur les consignes privées.</p>
          </> : null}
        </div> : null}
      </section>

      <section aria-labelledby="entrainer-devoir" className="mb-8">
        <h2 id="entrainer-devoir" className="mb-4 flex items-center gap-2 text-xl font-bold"><Dumbbell size={22} aria-hidden="true" /> S&apos;entraîner</h2>
        {entrainementDepuisConsigne && exercices.length > 0 ? <p className="mb-3 rounded-xl bg-[color:var(--color-surface-douce)] p-3 text-sm leading-6">Ces questions de révision partent de la <strong>consigne du devoir</strong>, faute de texte de leçon exploitable. Ce sont des exercices différents du travail à rendre ; ils ne constituent pas son corrigé.</p> : null}
        {exercices.length > 0 ? <EntrainementAdapte exercices={exercices} /> : null}
        {banque && <div className="mt-4 rounded-2xl border border-[color:var(--color-bordure)] p-5">
          <p className="m-0 mb-3 text-sm">{banque.exercices.length} exercices complémentaires avec indices et corrections sur « {ressource?.titre} ».</p>
          <Link href={`/app/banque/chapitres/${banque.ressourceId}?${contexteBanque}&onglet=exercices`} className="bouton bouton-secondaire">Faire les exercices du chapitre</Link>
        </div>}
        {exercices.length === 0 && !banque ? <p className="rounded-2xl border border-[color:var(--color-bordure)] p-5 text-sm leading-6">Les exercices automatiques ne sont proposés que lorsqu&apos;un support publié et correspondant au devoir est disponible. Ton professeur peut aussi ajouter ses propres exercices au cours.</p> : null}
      </section>

      <div className="rounded-2xl bg-[color:var(--color-surface-douce)] p-5">
        <h2 className="mb-2 text-lg font-bold">Ton devoir à rendre</h2>
        <p className="whitespace-pre-wrap text-sm leading-6">{leDevoir.consigne}</p>
        <Link href={`/app/devoirs/${id}`} className="bouton bouton-primaire">Retourner à mon devoir</Link>
      </div>
    </article>
  );
}
