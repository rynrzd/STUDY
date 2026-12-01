import Link from "next/link";
import { Bell, Building2, ChevronRight, Download, KeyRound, LogOut, Monitor, ShieldCheck, Smartphone, Users, type LucideIcon } from "lucide-react";
import { CopiesLocales } from "@/components/study/HorsLigne";
import { PreferencesMouvement } from "@/components/study/PreferencesMouvement";
import { PreferencesVerre } from "@/components/study/PreferencesVerre";
import { EnTetePage, ICONE, Panneau } from "@/components/study/ui";
import type { ContexteApp } from "@/lib/v6/contexte";
import { FormulairePreferences } from "./FormulairePreferences";

export const ONGLETS = [
  { cle: "compte", libelle: "Mon compte", icone: Users },
  { cle: "securite", libelle: "Sécurité", icone: ShieldCheck },
  { cle: "notifications", libelle: "Notifications", icone: Bell },
  { cle: "affichage", libelle: "Affichage", icone: Monitor },
  { cle: "sessions", libelle: "Sessions", icone: Smartphone },
  { cle: "donnees", libelle: "Mes données", icone: Download },
] as const;

function LienReglage({ href, titre, detail, action, Icone }: {
  href: string; titre: string; detail: string; action: string; Icone: LucideIcon;
}) {
  return (
    <Link href={href} className="atelier-ligne-matiere flex min-h-[76px] items-center gap-3 px-4 py-3 no-underline">
      <span className="tuile shrink-0"><Icone size={20} strokeWidth={1.75} aria-hidden="true" /></span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold text-[color:var(--color-encre)]">{titre}</span>
        <span className="meta block">{detail}</span>
      </span>
      <span className="shrink-0 text-sm font-semibold text-[color:var(--color-accent)]">{action}</span>
      <ChevronRight size={18} className="shrink-0 text-[color:var(--color-accent)]" aria-hidden="true" />
    </Link>
  );
}

/** Vue réelle et maquettes de développement partagent les mêmes composants. */
export function VueReglages({ onglet, ctx, p, initiales, role, mfaActive = false, autonome = false }: {
  onglet: string;
  ctx: ContexteApp;
  p: { categories?: Record<string, boolean>; calme_debut?: string; calme_fin?: string; copies_locales?: boolean };
  initiales: string;
  role: string;
  mfaActive?: boolean;
  autonome?: boolean;
}) {
  const personnel = ctx.roles.professeur || ctx.roles.admin;
  return (
    <div className="atelier-parametres mx-auto max-w-[1160px]">
      <EnTetePage sourcil="Mon espace" titre="Paramètres" sousTitre="Un espace à ton image. Chaque réglage a un effet réel." />
      <div className="atelier-reglages-grille mt-6">
        <nav className="atelier-reglages-navigation" aria-label="Sections des réglages">
          {ONGLETS.map(({ cle, libelle, icone: Icone }) => (
            <Link
              key={cle}
              href={cle === "compte" ? "/app/reglages" : `/app/reglages?onglet=${cle}`}
              aria-current={cle === onglet ? "page" : undefined}
              className="atelier-reglages-lien"
            >
              <Icone size={18} strokeWidth={1.75} className="mr-2 shrink-0" aria-hidden="true" />
              {libelle}
            </Link>
          ))}
        </nav>

        <div className="onglet-entree min-w-0" key={onglet}>
          {onglet === "compte" ? (
            <div className="grid gap-4">
              <section className="panneau flex items-center gap-4" aria-label="Profil">
                <span className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-[color:var(--color-rose-clair)] text-2xl font-extrabold text-[color:var(--color-accent)]" aria-hidden="true">{initiales}</span>
                <span className="min-w-0">
                  <span className="titre-bloc block font-bold">{ctx.personne.prenom} {ctx.personne.nom}</span>
                  <span className="meta block">{role}{ctx.classeActive ? ` · ${ctx.classeActive.libelle}` : ""}</span>
                  <span className="meta block">{autonome ? "Compte professeur indépendant · Tes choix restent modifiables" : "Profil rattaché à ton établissement"}</span>
                </span>
              </section>
              <section className="panneau flex items-center gap-4" aria-label="Établissement">
                <span className="tuile tuile-grande shrink-0" aria-hidden="true"><Building2 size={22} strokeWidth={1.75} /></span>
                <span className="min-w-0">
                  <span className="block font-bold">{autonome ? "Mon espace de cours" : ctx.personne.organisation ?? "Établissement"}</span>
                  <span className="meta block">{autonome ? "Tu peux créer tes classes, préparer tes cours et rejoindre une classe partagée grâce au code d'un collègue." : "Ton établissement gère tes affectations et les informations du profil scolaire."}</span>
                </span>
              </section>
              <Panneau titre="Accès rapides">
                <div className="grid gap-3">
                  <LienReglage href="/app/reglages?onglet=securite" titre="Protéger mon compte" detail="Mot de passe et double authentification" action="Ouvrir" Icone={ShieldCheck} />
                  {ctx.roles.professeur ? <LienReglage href="/professeur/classes" titre="Mes classes et mes matières" detail="Gérer mes enseignements et mes élèves" action="Ouvrir" Icone={Users} /> : null}
                  <LienReglage href="/app/reglages?onglet=affichage" titre="Personnaliser l’interface" detail="Effets de verre et animations" action="Ouvrir" Icone={Monitor} />
                </div>
              </Panneau>
            </div>
          ) : null}

          {onglet === "securite" ? (
            <div className="grid gap-4">
              <Panneau titre="Sécurité du compte">
                <p className="meta mt-0">Ces actions ouvrent les fonctions de sécurité existantes de Study.</p>
                <div className="grid gap-3">
                  <LienReglage href="/parametres" titre="Mot de passe" detail="Modifier ton mot de passe et contrôler l’accès à ton compte." action="Gérer" Icone={KeyRound} />
                  {personnel ? (
                    <LienReglage
                      href={mfaActive ? "/second-facteur" : "/second-facteur?activer=1"}
                      titre="Double authentification"
                      detail={mfaActive ? "Deuxième facteur exigé pour cet espace." : "Activer une protection supplémentaire avec une application de codes."}
                      action={mfaActive ? "Exigée" : "Activer"}
                      Icone={ShieldCheck}
                    />
                  ) : null}
                  <LienReglage href="/app/reglages?onglet=sessions" titre="Mes sessions" detail="Se déconnecter de cet appareil ou de tous les appareils." action="Voir" Icone={Smartphone} />
                </div>
              </Panneau>
            </div>
          ) : null}

          {onglet === "notifications" ? (
            <Panneau id="notifications" titre="Notifications">
              <FormulairePreferences
                initiales={{
                  categories: p.categories ?? { travail: true, classe: true, messages: true, revisions: true },
                  calme_debut: p.calme_debut ?? "21:00",
                  calme_fin: p.calme_fin ?? "07:00",
                  copies_locales: p.copies_locales ?? false,
                }}
                appareilPartage={ctx.personne.appareil === "partage"}
              />
            </Panneau>
          ) : null}

          {onglet === "affichage" ? (
            <div className="grid gap-4">
              {ctx.roles.professeur ? <Panneau titre="Finition Liquid Glass"><PreferencesVerre /></Panneau> : null}
              <Panneau id="effets" titre="Animations et accessibilité"><PreferencesMouvement /></Panneau>
              <Panneau id="appareil" titre="Copies sur cet appareil">
                {ctx.copiesLocales ? <CopiesLocales /> : (
                  <p className="m-0 text-[color:var(--color-encre-faible)]">Les copies hors ligne sont désactivées sur cet appareil. Active-les dans les notifications pour lire tes cours sans réseau.</p>
                )}
              </Panneau>
            </div>
          ) : null}

          {onglet === "sessions" ? (
            <Panneau titre="Sessions actives">
              <p className="m-0 text-[color:var(--color-encre-faible)]">
                Sur ordinateur partagé, la session expire après 30 minutes sans activité (8 heures au plus).
                Sur ton appareil, elle expire après 2 heures sans activité (12 heures au plus).
                Les brouillons conservés localement sont effacés à la déconnexion ; les fichiers téléchargés restent sur ton appareil.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <form method="post" action="/deconnexion">
                  <button type="submit" className="bouton bouton-primaire"><LogOut {...ICONE} /> Se déconnecter</button>
                </form>
                <form method="post" action="/deconnexion">
                  <input type="hidden" name="partout" value="oui" />
                  <button type="submit" className="bouton bouton-secondaire">Déconnecter tous mes appareils</button>
                </form>
              </div>
            </Panneau>
          ) : null}

          {onglet === "donnees" ? (
            <Panneau id="donnees" titre="Mes données">
              <p className="mb-4 text-[color:var(--color-encre-faible)]">Tu peux récupérer les données de ton compte dans un format ouvert.</p>
              <div className="mb-4 rounded-[var(--rayon-m)] bg-[color:var(--color-rose-clair)] p-4">
                <p className="mt-0"><strong>Exporter mes données</strong> — Profil, classes, notes, messages, révisions et projets.</p>
                <a href="/app/reglages/export" className="bouton bouton-primaire" download><Download {...ICONE} /> Télécharger (JSON)</a>
              </div>
              <ul className="grid gap-3 pl-5">
                <li><a href="/app/erreurs/export">Exporter mon carnet d’erreurs (CSV)</a></li>
                <li>Les notes et documents personnels restent privés ; les messages signalés peuvent être examinés par la modération.</li>
                <li>Une demande de suppression de compte doit être adressée à l’établissement, selon ses obligations de conservation.</li>
              </ul>
              <Link href="/confidentialite" className="mt-4 inline-block font-semibold text-[color:var(--color-accent)]">Politique de confidentialité</Link>
            </Panneau>
          ) : null}
        </div>
      </div>
    </div>
  );
}
