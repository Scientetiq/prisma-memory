// French (fr) texts of ../setting-problems-smtp.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { SP_SMTP } from "../setting-problems-smtp.ts";

export default overlay<typeof SP_SMTP>()({
  serverANameMailExampleCom: "server : un nom (mail.example.com) ou une adresse IPv4, sans schéma ni port",
  portMustBe165535587: "le port doit être compris entre 1 et 65535 (587 pour STARTTLS, 465 pour TLS)",
  encryptionMustBeStarttlsTlsOr: "le chiffrement doit être STARTTLS, TLS ou aucun chiffrement",
  withoutEncryptionMailLoginAndPassword: "sans chiffrement, le courrier, l’identifiant et le mot de passe circulent en clair ; acceptez le risque ou choisissez STARTTLS",
  couldNotParseTheRootCertificate: "le certificat racine n’a pas pu être lu : {message}",
  loginMustBeOneLineAt: "l’identifiant de connexion doit tenir sur une ligne, 254 caractères au maximum",
  senderAddressAnEMailMemory: "l’adresse d’expéditeur doit être une adresse e-mail (memory@example.com)",
  senderNameMustBeOneLine: "le nom d’expéditeur doit tenir sur une ligne, 100 caractères au maximum, sans guillemets ni chevrons",
  administratorEmailMustBeAnEmail: "l’adresse e-mail de l’équipe d’administration doit être une adresse e-mail valide",
  timeoutMustBe1120Seconds: "le délai d’attente doit être de 1 à 120 secondes",
  attemptsMustBe120: "le nombre de tentatives doit être de 1 à 20",
  retryDelayMustBe13600: "le délai avant une nouvelle tentative doit être de 1 à 3600 secondes",
  mailLogRetentionMustBe1: "la durée de conservation du journal des e-mails doit être de 1 à 365 jours",
  aServerIsRequiredMailExample: "un serveur est requis (mail.example.com)",
  aSenderAddressIsRequired: "une adresse d’expéditeur est requise",
  aLoginIsSetWithoutA: "un identifiant est défini sans mot de passe ; définissez un mot de passe ou effacez l’identifiant pour envoyer sans authentification",
});
