/**
 * Un seul enregistrement à la fois pour un formulaire, même si l'utilisateur
 * clique sur « Enregistrer » pendant que la sauvegarde automatique travaille.
 * Une modification intervenue entre-temps sera envoyée avec la nouvelle
 * version retournée par le premier enregistrement.
 */
export class FileSauvegarde {
  private enCours = false;
  private relancer = false;

  async executer(tache: () => Promise<boolean>): Promise<void> {
    if (this.enCours) {
      this.relancer = true;
      return;
    }
    this.enCours = true;
    try {
      do {
        this.relancer = false;
        // Un conflit réel ou une panne ne doit pas lancer une deuxième écriture.
        if (!await tache()) break;
      } while (this.relancer);
    } finally {
      this.enCours = false;
      this.relancer = false;
    }
  }
}
