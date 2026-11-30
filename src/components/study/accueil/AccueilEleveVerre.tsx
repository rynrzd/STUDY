import Link from "next/link";
import { ArrowRight, BookOpen, CalendarDays, ChevronRight, Clock3, Download, HandHelping, Lightbulb, MessageCircle, Sparkles, Target, Users } from "lucide-react";
import { CaseFaite } from "@/components/app/CaseFaite";
import { dateLisible } from "@/components/study/ui";
import type { DonneesAccueil } from "./AccueilEleve";

function sigle(matiere: string) {
  const mots = matiere.split(/[\s-]+/u).filter(Boolean);
  return (mots.length > 1 ? `${mots[0]![0]}${mots[1]![0]}` : matiere.slice(0, 2)).toUpperCase();
}

function EnteteSection({ id, titre, href, action }: { id: string; titre: string; href?: string; action?: string }) {
  return <div className="eleve-section-entete"><h2 id={id}>{titre}</h2>{href ? <Link href={href} className="eleve-lien-simple">{action ?? "Voir tout"}<ChevronRight size={16} aria-hidden="true" /></Link> : null}</div>;
}

/** Nouvelle présentation : garde toutes les actions existantes et n'invente aucune statistique. */
export function AccueilEleveVerre({ d }: { d: DonneesAccueil }) {
  return (
    <div className="eleve-page eleve-accueil">
      <header className="eleve-introduction">
        <div><p className="eleve-surtitre first-letter:uppercase">{d.dateLibelle}</p><h1>{d.prenom ? `${d.salut} ${d.prenom}.` : "Ton espace."}</h1><p className="eleve-sous-titre">Chaque petit progrès compte. On avance à ton rythme.</p></div>
        <Link href="/app/recherche" className="eleve-action-discrete"><Sparkles size={17} aria-hidden="true" /> Explorer les cours</Link>
      </header>

      <div className="eleve-tableau">
        <div className="eleve-colonne-principale">
          <BlocReprise d={d} />
          <section className="eleve-verre eleve-section" aria-labelledby="a-faire">
            <EnteteSection id="a-faire" titre="Tes prochains devoirs" href="/app/devoirs" action="Mes devoirs" />
            {d.taches.length === 0 ? <div className="eleve-etat-vide"><Clock3 size={20} aria-hidden="true" /><p>Rien à rendre pour le moment. Tu peux prendre de l’avance sur une révision.</p></div> : (
              <ul className="eleve-liste-taches">{d.taches.slice(0, 3).map((t) => <li key={t.id} className="eleve-tache">
                <CaseFaite devoir={t.id} fait={false} libelle={t.titre} />
                <Link href={`/app/devoirs/${t.id}`} className="eleve-tache-lien"><span className="eleve-tache-titre">{t.titre}</span><span className="eleve-meta">{t.matiere} · {t.echeance}</span></Link>
                <ChevronRight size={18} aria-hidden="true" className="eleve-chevron" />
              </li>)}</ul>
            )}
          </section>
          <section className="eleve-section" aria-labelledby="tes-cours">
            <EnteteSection id="tes-cours" titre="Mes cours" href="/app/cours" action="Toutes les matières" />
            {d.cours.length === 0 ? <div className="eleve-verre eleve-etat-vide"><BookOpen size={20} aria-hidden="true" /><p>Les cours apparaîtront ici dès leur ouverture par tes professeurs.</p></div> : (
              <ul className="eleve-cours-apercu">{d.cours.slice(0, 6).map((c) => <li key={c.id}><Link href={`/app/cours/${c.id}`} className="eleve-verre eleve-cours-lien"><span className="eleve-icone-matiere" aria-hidden="true">{sigle(c.matiere)}</span><span className="eleve-cours-texte"><strong>{c.matiere}</strong><span className="eleve-meta">{c.libelle}</span></span><ChevronRight size={19} aria-hidden="true" className="eleve-chevron" /></Link></li>)}</ul>
            )}
          </section>
          <nav className="eleve-raccourcis" aria-label="Accès rapides">
            <Link href="/app/reviser" className="eleve-verre eleve-raccourci"><Target size={19} aria-hidden="true" /><span>Réviser</span><ChevronRight size={16} aria-hidden="true" /></Link>
            <Link href="/app/hors-ligne" className="eleve-verre eleve-raccourci"><Download size={19} aria-hidden="true" /><span>Hors ligne</span><ChevronRight size={16} aria-hidden="true" /></Link>
            <Link href="/app/agenda" className="eleve-verre eleve-raccourci"><CalendarDays size={19} aria-hidden="true" /><span>Agenda</span><ChevronRight size={16} aria-hidden="true" /></Link>
          </nav>
        </div>

        <aside className="eleve-colonne-annexe" aria-label="Ta semaine et ta classe">
          <section className="eleve-verre eleve-section" aria-labelledby="semaine">
            <EnteteSection id="semaine" titre="Cette semaine" href="/app/agenda" action="Agenda" />
            {d.semaine === null ? <p role="alert" className="eleve-meta">L’agenda n’a pas pu être chargé. Réessaie en ouvrant l’agenda.</p> : d.semaine.length === 0 ? <div className="eleve-etat-vide"><CalendarDays size={20} aria-hidden="true" /><p>Rien de prévu dans les sept prochains jours.</p></div> : (
              <ul className="eleve-agenda-liste">{d.semaine.map((e) => <li key={e.cle} className="eleve-agenda-ligne"><span className="eleve-agenda-jour">{e.jour}</span><span><strong>{e.titre}</strong><small>{e.genre}</small></span></li>)}</ul>
            )}
          </section>
          <section className="eleve-verre eleve-section" aria-labelledby="classe-direct">
            <EnteteSection id="classe-direct" titre="La vie de ta classe" href="/app/classe" action="Ma classe" />
            {d.enDirect ? <Link href={d.enDirect.lien} className="eleve-actualite"><span className="eleve-icone-douce"><MessageCircle size={21} aria-hidden="true" /></span><span><strong>{d.enDirect.titre}</strong><small>{d.enDirect.sujet} · {d.enDirect.quand}</small></span><ChevronRight size={16} aria-hidden="true" /></Link> : <p className="eleve-meta">Aucune nouvelle discussion depuis ta dernière visite.</p>}
            {d.consultation ? <Link href={d.consultation.lien} className="eleve-actualite eleve-actualite-rose"><span className="eleve-icone-douce"><Users size={20} aria-hidden="true" /></span><span><strong>{d.consultation.titre}</strong><small>Consultation de la classe{d.consultation.fermeLe ? ` · jusqu’au ${dateLisible(d.consultation.fermeLe, { day: "numeric", month: "long" })}` : ""}</small></span><ChevronRight size={16} aria-hidden="true" /></Link> : null}
          </section>
          <section className="eleve-verre eleve-section" aria-labelledby="revision-suggeree">
            <EnteteSection id="revision-suggeree" titre={d.suggestion ? "À retravailler" : "Réviser ensemble"} />
            {d.suggestion ? <><p className="eleve-proposition-titre">{d.suggestion.notion}</p><p className="eleve-meta">{d.suggestion.cours}</p><p className="eleve-aide-texte"><Lightbulb size={19} aria-hidden="true" />{d.suggestion.explication}</p><Link href="/app/reviser" className="eleve-action-discrete">Reprendre cette notion <ArrowRight size={17} aria-hidden="true" /></Link></> : d.ensemble ? <><p className="eleve-proposition-titre">{d.ensemble.titre}</p><p className="eleve-meta">{d.ensemble.debut} · {d.ensemble.inscrits}/{d.ensemble.capacite} inscrits</p><Link href={d.ensemble.lien} className="eleve-action-discrete"><Users size={17} aria-hidden="true" /> Voir la séance</Link></> : <><p className="eleve-meta">Besoin d’un coup de pouce sur un exercice ?</p><Link href="/app/aide" className="eleve-action-discrete"><HandHelping size={17} aria-hidden="true" /> Débloque-moi</Link></>}
          </section>
        </aside>
      </div>
    </div>
  );
}

function BlocReprise({ d }: { d: DonneesAccueil }) {
  const tache = d.taches[0];
  const contenu = tache ? { titre: tache.titre, texte: null, lien: `/app/devoirs/${tache.id}`, action: "Ouvrir mon devoir", meta: `${tache.matiere} · ${tache.echeance}` }
    : d.premiereVisite ? { titre: "Bienvenue dans ton espace", texte: "Retrouve tes cours et avance sereinement.", lien: "/app/bienvenue", action: "Commencer", meta: null }
    : d.reprise ? { titre: d.reprise.titre, texte: d.reprise.objectif, lien: `/app/seances/${d.reprise.id}`, action: d.reprise.dejaLue ? "Reprendre ma séance" : "Ouvrir la séance", meta: d.reprise.contexte }
    : { titre: "Prêt à apprendre quelque chose ?", texte: "Choisis un cours pour commencer à ton rythme.", lien: "/app/cours", action: "Voir mes cours", meta: null };
  return (
    <section className="eleve-verre eleve-hero" aria-labelledby="eleve-prochaine-etape">
      <div className="eleve-hero-contenu">
        <p className="eleve-surtitre">{tache ? "TA PROCHAINE PRIORITÉ" : d.premiereVisite ? "TES PREMIERS PAS" : "TA PROCHAINE ÉTAPE"}</p>
        <h2 id="eleve-prochaine-etape">{contenu.titre}</h2>
        {contenu.meta ? <p className="eleve-hero-meta"><BookOpen size={17} aria-hidden="true" />{contenu.meta}</p> : null}
        {contenu.texte ? <p className="eleve-hero-texte">{contenu.texte}</p> : null}
        <Link href={contenu.lien} className="eleve-bouton-principal">{contenu.action}<ArrowRight size={18} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}
