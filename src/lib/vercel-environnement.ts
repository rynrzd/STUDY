const SERVICES_PRIVES = [
  "SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY", "SUPABASE_SECRET_KEY", "WORKER_DATABASE_URL",
  "SESSION_ENCRYPTION_KEY", "SESSION_ENCRYPTION_KEY_PRECEDENTE", "CRON_SECRET",
  "CHATGPT_OAUTH_DATABASE_URL", "CHATGPT_OAUTH_SIGNING_KEY",
  "COLLAB_ORIGIN", "COLLAB_TICKET_KEY", "SMTP_HOST", "SMTP_USER", "SMTP_PASSWORD",
];

/** Les comptes et données de recette tournent sur une pile isolée locale ou CI. */
export function verifierApercuVercel(source: Record<string, string | undefined> = process.env): void {
  if (source.VERCEL_ENV !== "preview") return;
  const variablesPrivees = SERVICES_PRIVES.filter(nom => source[nom]?.trim());
  if (variablesPrivees.length > 0) {
    throw new Error(`Aperçu Vercel non isolé : retirer les liaisons privées (${variablesPrivees.join(", ")}).`);
  }
}
