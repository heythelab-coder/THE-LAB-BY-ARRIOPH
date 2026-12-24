/**
 * Les seuils, en secondes. La page /signals les affiche tels quels : ce qu'elle
 * annonce est donc toujours ce que le site fait.
 */
export const RULES = {
  read: 3, // devant une section pour la compter comme lue
  need: 3, // sur un probleme pour qu'il compte
  hover: 1.2, // sur le bouton sans cliquer
  facing: 9, // devant le bouton de fin sans agir
  known: 4, // deja passees sur une section pour parler de retour
  left: 5, // d'absence avant ce retour
  skim: 3, // de defilement rapide d'affilee
  away: 15, // dans un autre onglet
  article: 20, // sur un article, au-dela de 60 %
  selection: 12, // caracteres selectionnes
  report: 20, // actives avant le bilan
  reportRead: 2, // sections lues avant le bilan
  idle: 30, // sans geste avant d'arreter de compter
  gap: 8, // de silence entre deux messages
  note: 9, // d'affichage d'un message
};
