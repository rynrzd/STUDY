/**
 * Excel, LibreOffice et d'autres tableurs peuvent interpréter une cellule CSV
 * comme une formule, y compris après espaces ou caractères invisibles.
 * L'apostrophe empêche cette interprétation sans retirer la saisie d'origine.
 */
export function desamorcerFormuleCsv(valeur: string): string {
  return /^[\u0000-\u0020\u007f\u00a0\u200b-\u200f\u2028\u2029\u2060\ufeff]*[=+\-@]/u.test(valeur) || /^[\t\r\n]/u.test(valeur)
    ? `'${valeur}`
    : valeur;
}
