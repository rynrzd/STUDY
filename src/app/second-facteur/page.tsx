import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SecondFacteur } from "@/components/site/SecondFacteur";
import { pagePrivee } from "@/lib/metadonnees";
import {
  etapeSecondFacteur,
  etapeSecondFacteurVolontaire,
  facteurVerifieDe,
  preparerEnrolement,
  secondFacteurExige,
} from "@/lib/second-facteur";
import { destinationApresConnexion, sessionIdentification } from "@/lib/session-serveur";

export const metadata: Metadata = pagePrivee({
  titre: "Second facteur",
  description: "Vérification en deux étapes des comptes d'administration.",
});

/**
 * Le second facteur — cahier V5, §1.
 *
 * Cette page n'est pas atteignable par choix : on y est envoyé. Un compte
 * soumis au second facteur qui n'a pas présenté de code ne peut aller nulle
 * part ailleurs — c'est ce qui distingue une exigence d'une suggestion.
 *
 * Rendue à la demande, jamais mise en cache : l'écran dépend de l'état exact
 * de la session, et un enrôlement prérendu n'aurait aucun sens.
 */
export const dynamic = "force-dynamic";

export default async function PageSecondFacteur({ searchParams }: { searchParams: Promise<{ activer?: string }> }) {
  const personne = await sessionIdentification();
  if (personne === null) redirect("/connexion");
  if (personne.activationRequise) redirect("/activation");

  const { activer } = await searchParams;
  const volontaire = activer === "1" && personne.roles.includes("professeur") && !(await secondFacteurExige(personne));
  const etape = volontaire ? await etapeSecondFacteurVolontaire(personne) : await etapeSecondFacteur(personne);
  const destination = volontaire ? "/app/reglages" : destinationApresConnexion(personne);

  // Rien à faire ici : soit le second facteur n'est pas exigé, soit cette
  // session l'a déjà présenté. On ne laisse pas une page d'enrôlement ouverte
  // à qui n'en a pas besoin.
  if (etape === "sans_objet" || etape === "verifie") redirect(destination);

  const enrolement = etape === "a_enroler" ? await preparerEnrolement(personne) : null;

  // Un facteur deja enrole : on ne refait pas le QR, on demande seulement le
  // code. Son identifiant est relu, jamais conserve.
  const facteurConnu = etape === "a_verifier" ? await facteurVerifieDe(personne) : null;

  // La préparation a échoué chez le fournisseur d'identité. L'écran n'a alors
  // ni clé ni formulaire — et c'est un état qu'il faut pouvoir nommer : sans
  // repère, un parcours automatisé conclut « aucune clé présentée » là où la
  // vraie phrase est « la clé n'a pas pu être fabriquée ».
  //
  // La personne, elle, a besoin d'un moyen de réessayer qui ne suppose pas
  // qu'elle sache recharger une page.
  if (enrolement !== null && "erreur" in enrolement) {
    return (
      <div className="contenu-site py-16">
        <h1 className="m-0 text-[length:var(--text-h1-app)] leading-[var(--text-h1-app--line-height)]">
          Vérification en deux étapes
        </h1>
        <p
          role="alert"
          data-testid="second-facteur-erreur"
          className="m-0 mt-6 max-w-[60ch] rounded-[var(--radius-carte)] border border-[color:var(--color-erreur)] bg-[color:var(--color-erreur-fond)] p-4 text-[color:var(--color-erreur)]"
        >
          {enrolement.erreur}
        </p>
        <p className="m-0 mt-6">
          <a
            href="/second-facteur"
            data-testid="second-facteur-reessayer"
            className="bouton bouton-secondaire"
          >
            Réessayer
          </a>
        </p>
      </div>
    );
  }

  return (
    <div className="contenu-site py-16">
      <h1 className="m-0 text-[length:var(--text-h1-app)] leading-[var(--text-h1-app--line-height)]">
        Vérification en deux étapes
      </h1>
      <p className="m-0 mt-3 max-w-[62ch] text-[color:var(--color-encre-faible)]">
        {volontaire
          ? "Active une protection supplémentaire pour ton compte professeur. Une fois le code confirmé, il sera demandé à chaque nouvelle connexion. Garde une copie sécurisée de ta clé de récupération."
          : `Votre compte administre ${personne.portee === "editeur" ? "le site" : "un établissement"}. Un mot de passe seul ne suffit pas : il faut aussi un code produit par votre téléphone, qui change toutes les trente secondes.`}
      </p>

      <div className="mt-9 max-w-[52rem]">
        <SecondFacteur
          facteurId={enrolement === null ? (facteurConnu ?? "") : enrolement.facteurId}
          qrCode={enrolement === null ? null : enrolement.qrCode}
          secret={enrolement === null ? null : enrolement.secret}
          dejaEnrole={etape === "a_verifier"}
          destination={destination}
          activationVolontaire={volontaire}
        />
      </div>
    </div>
  );
}
