// French (fr) texts of ../settings-smtp.ts. Placeholders and setting keys stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-smtp.ts";

export default overlay<typeof M>()({
  enabled: "Envoi des e-mails : approbations, demandes de suppression de réunions, synthèse destinée aux responsables des connaissances, nouvelle réunion pour ses participants. Désactivé : les e-mails attendent dans la file ; le message de test fonctionne même quand l’envoi est désactivé",
  host: "Serveur de messagerie : un nom d’hôte (mail.example.com) ou une adresse IPv4, sans schéma ni port",
  port: "Port : 587 : STARTTLS, 465 : TLS dès le premier octet, 25 : sans chiffrement",
  security: "Chiffrement : starttls (TLS sur 587), tls (TLS dès le premier octet, 465) ou none : l’identifiant et le mot de passe circulent en clair (seulement avec insecure_ack)",
  insecure_ack: "L’équipe d’administration comprend que, sans chiffrement, l’identifiant, le mot de passe et les e-mails circulent en clair sur le réseau. Sans cette case cochée, le mode none n’est pas enregistré",
  ca_cert: "Certificat racine du serveur de messagerie (PEM, une chaîne convient) quand il est émis par une autorité interne. Vide : la liste de racines intégrée de Node.js",
  username: "Identifiant du compte expéditeur ; vide : le serveur accepte les e-mails sans connexion (relais par adresse)",
  password: "Mot de passe du compte expéditeur : stocké chiffré, jamais renvoyé à la console",
  from_address: "Adresse de l’expéditeur, par exemple memory@example.com : tous les e-mails de la mémoire sont envoyés depuis elle",
  from_name: "Nom de l’expéditeur dans les e-mails ; vide : le nom du système (locale.product_name, à défaut le nom du logiciel)",
  admin_email: "E-mail de l’équipe d’administration pour les notifications de la mémoire (pannes, rapports) ; vide : les notifications n’apparaissent que dans la console",
  timeout_sec: "Délai de la connexion au serveur de messagerie et de sa réponse, en secondes (1–120)",
  max_attempts: "Tentatives d’envoi d’un même e-mail (1–20) : après le dernier échec, l’e-mail prend le statut « erreur » avec le motif",
  retry_base_sec: "Pause avant une nouvelle tentative, en secondes (1–3600) : doublée à chaque tentative, au plus une heure",
  keep_days: "Combien de jours la file conserve les e-mails envoyés et abandonnés (le journal « E-mail »), après quoi les lignes sont supprimées (1–365)",
});
