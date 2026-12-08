// The e-mail settings form of the admin panel in French. Same constants and keys as en.ts.
import { productName } from "../../i18n/brand";
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { LdapField } from "../../lib/ldap-form";

export const SMTP_GROUPS: Messages<typeof en.SMTP_GROUPS> = [
    { title: "Serveur", fields: [
            { key: "host", category: "smtp", kind: "text", label: "Serveur de messagerie", placeholder: "mail.example.com", hint: "Nom d’hôte ou adresse IPv4, sans schéma ni port." },
            { key: "port", category: "smtp", kind: "number", label: "Port", hint: "587 pour STARTTLS, 465 pour TLS dès le premier octet, 25 sans chiffrement." },
            { key: "security", category: "smtp", kind: "smtp_security", label: "Chiffrement", hint: "STARTTLS bascule le port 587 en TLS ; TLS démarre dès le premier octet sur le port 465. Le certificat du serveur est toujours vérifié." },
            { key: "insecure_ack", category: "smtp", kind: "bool", label: "Je comprends : sans chiffrement, l’identifiant, le mot de passe et les messages circulent en clair sur le réseau" },
            { key: "ca_cert", category: "smtp", kind: "multiline", label: "Certificat racine du serveur (PEM)", placeholder: "-----BEGIN CERTIFICATE-----\n…\n-----END CERTIFICATE-----",
                hint: "Obligatoire si le certificat du serveur de messagerie provient d’une autorité interne. Vide, le magasin de confiance système du serveur de la mémoire est utilisé." },
            { key: "timeout_sec", category: "smtp", kind: "number", label: "Délai d’attente, s", hint: "1 à 120 : pour la connexion et pour chaque réponse du serveur." },
        ] },
    { title: "Compte expéditeur", hint: "Sans identifiant, l’envoi se fait sans authentification (relais par l’adresse du serveur de la mémoire).", fields: [
            { key: "username", category: "smtp", kind: "text", label: "Identifiant", placeholder: "memory@example.com" },
            { key: "password", category: "smtp", kind: "secret", label: "Mot de passe" },
        ] },
    { title: "Messages", fields: [
            { key: "from_address", category: "smtp", kind: "text", label: "Adresse de l’expéditeur", placeholder: "memory@example.com" },
            { key: "from_name", category: "smtp", kind: "text", label: "Nom de l’expéditeur", get placeholder() { return `${productName()}`; } },
            { key: "workplace_url", category: "access", kind: "text", label: "Adresse du portail pour les liens", placeholder: "https://memory.example.com",
                hint: "Les e-mails et les réponses des agents renvoient vers le portail. Vide, la rubrique est citée sans lien." },
            { key: "admin_email", category: "smtp", kind: "text", label: "Adresse e-mail de notification de l’équipe d’administration", placeholder: "admin@example.com",
                hint: "Reçoit les pannes et les rapports de la mémoire. Vide, les notifications ne s’affichent que dans la console." },
        ] },
    { title: "File d’attente", hint: "Les e-mails sont mis en file d’attente. Après un échec temporaire, l’envoi est retenté avec un délai doublé, jusqu’à une heure. Après la dernière tentative, le message est marqué en échec avec son motif.", fields: [
            { key: "max_attempts", category: "smtp", kind: "number", label: "Tentatives par message", hint: "1 à 20." },
            { key: "retry_base_sec", category: "smtp", kind: "number", label: "Délai initial avant nouvelle tentative, s", hint: "1 à 3 600." },
            { key: "keep_days", category: "smtp", kind: "number", label: "Conservation du journal des e-mails, jours", hint: "1 à 365 : les messages envoyés et abandonnés sont conservés, puis supprimés." },
        ] },
];

export const SMTP_ENABLED: Messages<typeof en.SMTP_ENABLED> = { key: "enabled", category: "smtp", kind: "bool", label: "Envoi des e-mails activé",
    hint: "Désactivé, les messages attendent dans la file d’attente. Activez-le une fois le serveur et l’adresse de l’expéditeur définis. L’e-mail de test fonctionne même lorsque l’envoi est désactivé." };

export const MAIL_KIND_TITLES: Messages<typeof en.MAIL_KIND_TITLES> = {
    test: "message de test",
    approval: "demande d’approbation",
    meeting_delete: "demande de suppression de réunion",
    curator_digest: "récapitulatif hebdomadaire pour les responsables des connaissances",
    meeting_new: "notification de nouvelle réunion",
    custody: "fiches confiées après le départ d’une personne",
};

export const MAIL_STATUS_TITLES: Messages<typeof en.MAIL_STATUS_TITLES> = {
    pending: "en attente",
    sending: "envoi en cours",
    sent: "envoyé",
    failed: "en échec",
    cancelled: "annulé",
};

export const SMTP_ERROR_TITLES: Messages<typeof en.SMTP_ERROR_TITLES> = {
    smtp_not_configured: "la messagerie n’est pas configurée",
    smtp_dns_failed: "le nom du serveur n’a pas pu être résolu",
    smtp_unreachable: "serveur injoignable",
    smtp_timeout: "le serveur n’a pas répondu",
    smtp_tls_failed: "erreur de chiffrement ou de certificat",
    smtp_auth_failed: "le serveur a refusé l’authentification",
    smtp_rejected: "le serveur a refusé la remise",
    smtp_temporary: "refus temporaire",
    smtp_interrupted: "remise interrompue",
    smtp_failed: "e-mail non envoyé",
    participant_removed: "la personne a été retirée de la réunion",
    recipient_not_participant: "la personne destinataire ne participe pas à la réunion",
    recipient_check_failed: "la personne destinataire n’a pas pu être vérifiée",
    custody_not_current: "la garde des fiches ne correspond plus au message",
};

export const TEXT: Messages<typeof en.TEXT> = {
  unencryptedDelivery: "envoi non chiffré",
  portNormallyUsesButTLSFromThe: (value1: string | number | null | undefined, value2: string | number | null | undefined): string => `Le port ${value1} utilise normalement ${value2}, mais TLS dès le premier octet est sélectionné. L’e-mail de test risque d’attendre jusqu’à l’expiration du délai. TLS utilise normalement le port 465.`,
  noEncryption: "sans chiffrement",
  portNormallyExpectsTLSFromTheFirst: (value1: string | number | null | undefined): string => `Le port 465 attend normalement TLS dès le premier octet, mais « ${value1} » est sélectionné. L’e-mail de test risque d’attendre jusqu’à l’expiration du délai. STARTTLS utilise normalement le port 587 ; l’envoi non chiffré, le port 25.`,
  aLoginIsSetWithoutAPassword: "un identifiant est défini sans mot de passe ; définissez un mot de passe ou effacez l’identifiant pour envoyer sans authentification",
  aSenderAddressIsRequired: "une adresse d’expéditeur est obligatoire",
  aServerIsRequiredMailExampleCom: "un serveur est obligatoire (mail.example.com)",
  mailLogRetentionMustBeDays: "la conservation du journal des e-mails doit être comprise entre 1 et 365 jours",
  retryDelayMustBeSeconds: "le délai avant nouvelle tentative doit être compris entre 1 et 3 600 secondes",
  attemptsMustBe: "le nombre de tentatives doit être compris entre 1 et 20",
  timeoutMustBeSeconds: "le délai d’attente doit être compris entre 1 et 120 secondes",
  administratorEmailMustBeAnEmailAddress: "l’adresse de notification de l’équipe d’administration doit être une adresse e-mail",
  senderNameMustBeOneLineAt: "le nom de l’expéditeur doit tenir sur une ligne, 100 caractères au maximum, sans guillemets ni chevrons",
  senderAddressMustBeAnEmailAddress: "l’adresse de l’expéditeur doit être une adresse e-mail (memory@example.com)",
  loginMustBeOneLineAtMost: "l’identifiant doit tenir sur une ligne, 254 caractères au maximum",
  theRootCertificateCouldNotBeParsed: "le certificat racine n’a pas pu être lu : aucun bloc -----BEGIN CERTIFICATE-----",
  withoutEncryptionMailLoginAndPasswordTravel: "sans chiffrement, les e-mails, l’identifiant et le mot de passe circulent en clair ; acceptez le risque ou choisissez STARTTLS",
  encryptionMustBeSTARTTLSTLSOrNo: "le chiffrement doit être STARTTLS, TLS ou aucun",
  portMustBeForSTARTTLSForTLS: "le port doit être compris entre 1 et 65 535 (587 pour STARTTLS, 465 pour TLS)",
  serverMustBeAHostNameMail: "le serveur doit être un nom d’hôte (mail.example.com) ou une adresse IPv4, sans schéma ni port",
};
