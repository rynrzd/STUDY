import Link from "next/link";
import { Bell, CheckCheck, Settings } from "lucide-react";
import { EnTetePage, EtatErreur, EtatVide, ICONE, Panneau, dateLisible } from "@/components/study/ui";
import { contexteApp, idRequete } from "@/lib/v6/contexte";
import { decrireNotification, notifications } from "@/lib/v6/eleve";
import { ouvrirNotification, toutLu } from "./actions";

export const metadata = { title: "Notifications" };
export const dynamic = "force-dynamic";

/**
 * E29 — Notifications regroupées par sujet, lues ou non. Ouvrir passe par une
 * action qui marque lu (idempotent) puis mène à l'objet, dont les droits
 * sont revérifiés à l'ouverture : un objet retiré affiche « pas accessible ».
 * Aucune notification ne recopie de texte de message.
 */
export default async function PageNotifications({ searchParams }: { searchParams: Promise<{ filtre?: string }> }) {
  const ctx = await contexteApp();
  const { filtre } = await searchParams;
  const nonLues = filtre === "non-lues";
  const liste = await notifications(ctx.jeton, { limite: 100, nonLuesSeulement: nonLues });
  const parSujet = new Map<string, NonNullable<typeof liste>>();
  for (const n of liste ?? []) {
    const sujet = decrireNotification(n).sujet;
    parSujet.set(sujet, [...(parSujet.get(sujet) ?? []), n]);
  }

  return (
    <div className="eleve-notifications mx-auto max-w-[880px]">
      <EnTetePage
        sourcil="Mon espace"
        titre="Notifications"
        sousTitre="Les nouvelles de tes cours, de tes échanges et de ta classe, réunies au même endroit."
        actions={
          <>
            <form action={toutLu}>
              <button type="submit" className="bouton bouton-secondaire inline-flex items-center gap-2">
                <CheckCheck {...ICONE} /> Tout marquer comme lu
              </button>
            </form>
            <Link href="/app/reglages?onglet=notifications#notifications" className="bouton bouton-discret" aria-label="Préférences de notification">
              <Settings {...ICONE} />
            </Link>
          </>
        }
      />
      <nav aria-label="Filtrer les notifications" className="eleve-notifications-filtres mb-5 flex flex-wrap gap-2">
        <Link href="/app/notifications" aria-current={!nonLues ? "page" : undefined} className="eleve-notifications-filtre">Toutes</Link>
        <Link href="/app/notifications?filtre=non-lues" aria-current={nonLues ? "page" : undefined} className="eleve-notifications-filtre">Non lues</Link>
      </nav>
      {liste === null ? (
        <EtatErreur requestId={idRequete()} />
      ) : liste.length === 0 ? (
        <EtatVide icone={Bell} titre={nonLues ? "Tout est lu" : "Aucune notification"} texte="Tu seras prévenu ici des nouveaux cours, des réponses à tes messages, des consultations et de tes fiches prêtes." />
      ) : (
        <div className="eleve-notifications-groupes grid gap-5">
          {[...parSujet.entries()].map(([sujet, items]) => (
            <Panneau key={sujet} titre={`${sujet} · ${items.length}`}>
              <ul className="m-0 list-none p-0">
                {items.map((n) => {
                  const d = decrireNotification(n);
                  return (
                    <li key={n.id} className="eleve-notification-ligne ligne" data-lue={n.luLe !== null ? "oui" : "non"}>
                      <span className="eleve-notification-icone" aria-hidden="true"><Bell size={19} strokeWidth={1.75} /></span>
                      <form action={ouvrirNotification} className="min-w-0 flex-1">
                        <input type="hidden" name="notification" value={n.id} />
                        <input type="hidden" name="lien" value={d.lien} />
                        <button type="submit" className="w-full cursor-pointer border-0 bg-transparent p-0 text-left" aria-label={`Ouvrir la notification : ${d.titre}`}>
                          <span className={`block ${n.luLe === null ? "font-semibold" : ""}`}>{d.titre}</span>
                          <span className="meta">{dateLisible(n.survenuLe, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                        </button>
                      </form>
                      {n.luLe === null ? <span className="eleve-notification-point" aria-label="Non lue" /> : null}
                    </li>
                  );
                })}
              </ul>
            </Panneau>
          ))}
        </div>
      )}
    </div>
  );
}
