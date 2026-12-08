// French (fr) texts of ../mail-identity.ts. Placeholders and setting keys stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../mail-identity.ts";

export default overlay<typeof M>()({
  subjectBoth: "Les comptes liés à votre profil {product} ont changé",
  subjectAdded: "Un compte a été lié à votre profil {product}",
  subjectRemoved: "Un compte a été dissocié de votre profil {product}",
  intro: "L’équipe d’administration {product} a modifié les comptes liés à votre profil dans {product}.",
  added: "Lié : {account} {id}.",
  removed: "Dissocié : {account} {id}.",
  agents: "Un compte lié sert à se connecter à {product}, et des agents agissent en votre nom par ce biais, y compris sur vos fiches personnelles.",
  unexpected: "Si ce changement vous surprend, contactez sans attendre l’équipe d’administration {product}.",
  keys: "Vos clés et connexions : {where}",
  keysPlace: "dans le portail {product}",
  systemAd: "compte d’annuaire de l’entreprise",
  systemSap: "compte SAP",
  systemTelegram: "compte Telegram",
  systemHub: "compte du portail interne",
  systemSso: "compte d’authentification unique",
  systemOther: "compte",
});
