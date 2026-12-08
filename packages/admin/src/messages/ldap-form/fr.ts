// The LDAP and mail-security form texts in French. Same constants and keys as en.ts.
import type { Messages } from "../../i18n/core";
import type * as en from "./en";
import type { LdapField } from "../../lib/ldap-form";

export const LDAP_GROUPS: Messages<typeof en.LDAP_GROUPS> = [
    { title: "Contrôleurs", fields: [
            { key: "servers", kind: "hosts", label: "Contrôleurs d’annuaire", placeholder: "dc1.example.test\ndc2.example.test",
                hint: "Un par ligne : nom de contrôleur ou de domaine (toutes les adresses de example.test sont vérifiées) ou adresse IP. Saisissez le port séparément." },
            { key: "port", kind: "number", label: "Port", hint: "0 sélectionne la valeur par défaut du mode : 636 pour LDAPS, 389 pour StartTLS ou sans chiffrement." },
            { key: "connect_timeout_sec", kind: "number", label: "Délai de connexion, s", hint: "1–60 : durée d’attente pour chaque adresse avant de passer à la suivante." },
            { key: "timeout_sec", kind: "number", label: "Délai d’opération, s", hint: "1–120 : liaison (bind) et recherche." },
        ] },
    { title: "Chiffrement", fields: [
            { key: "tls_mode", kind: "tls", label: "Mode", hint: "LDAPS utilise TLS dès le premier octet sur le port 636 ; StartTLS fait passer le port 389 en TLS. En mode basic, vous pouvez accepter le risque et n’utiliser aucun chiffrement si les contrôleurs ne prennent pas en charge LDAPS. Les mots de passe du personnel pour la connexion externe empruntent le même canal. Le mode advanced exige LDAPS pour la connexion externe." },
            { key: "insecure_ack", kind: "bool", label: "Je comprends : sans chiffrement, les mots de passe des personnes, y compris ceux de la connexion externe, circulent en clair sur le réseau" },
            { key: "ca_cert", kind: "multiline", label: "Certificat racine de l’annuaire (PEM)", placeholder: "-----BEGIN CERTIFICATE-----\n…\n-----END CERTIFICATE-----",
                hint: "Une chaîne de certificats est acceptée. Si le champ est vide, le magasin de confiance du système du serveur de la mémoire est utilisé ; les autorités de certification d’entreprise en sont généralement absentes." },
            { key: "tls_server_name", kind: "text", label: "Nom d’hôte du certificat", placeholder: "dc1.example.test",
                hint: "Obligatoire lorsque les contrôleurs sont désignés par des adresses IP : le certificat est vérifié par rapport à ce nom, alors que la connexion utilise l’adresse IP." },
        ] },
    { title: "Compte de service et recherche", fields: [
            { key: "bind_dn", kind: "text", label: "DN du compte de service", placeholder: "CN=svc-memory,OU=Service Accounts,DC=corp,DC=example",
                hint: "Accès à l’annuaire en lecture seule : sert à trouver une personne avant de vérifier son mot de passe." },
            { key: "bind_password", kind: "secret", label: "Mot de passe du compte de service" },
            { key: "base_dn", kind: "text", label: "Où trouver les personnes (DN de base)", placeholder: "DC=corp,DC=example" },
            { key: "user_filter", kind: "multiline", label: "Filtre de recherche des personnes",
                hint: "{account} est le nom court (user dans CORP\\user ou user@example.com) ; {upn} est le nom tel que saisi. Les valeurs sont échappées selon la RFC 4515." },
            { key: "attributes", kind: "json", label: "Noms des attributs", hint: "Attributs de l’annuaire pour l’identifiant, le nom complet, le département, les groupes, objectGUID, le matricule, la fonction (title, pour la recherche dans l’annuaire) et le prénom (given_name, givenName dans AD, utilisé dans le message d’accueil du portail)." },
        ] },
    { title: "Qui peut se connecter", fields: [
            { key: "password_login", kind: "bool", label: "Mot de passe de l’annuaire sur la page de connexion du portail",
                hint: "Désactivé : les personnes se connectent uniquement par le fournisseur d’identité ; à désactiver quand le fournisseur d’identité demande un second facteur. Ne s’applique que tant que la connexion par le fournisseur d’identité est activée et renseignée. La connexion depuis l’extérieur, la recherche de personnes et les groupes continuent d’utiliser l’annuaire." },
            { key: "login_groups", kind: "lines", label: "Groupes d’accès", placeholder: "CN=memory-users,OU=Groups,DC=corp,DC=example",
                hint: "Un par ligne : DN ou nom (CN). Seuls les membres peuvent se connecter ; la fiche d’une personne est créée à sa première connexion." },
            { key: "nested_groups", kind: "bool", label: "Inclure les groupes imbriqués", hint: "Règle d’appartenance transitive d’AD ; uniquement pour les groupes indiqués par DN." },
            { key: "domains", kind: "hosts", label: "Domaines de connexion autorisés", placeholder: "example.com\nCORP",
                hint: "Si le champ est vide, tout domaine est autorisé (les personnes sont toujours recherchées sous le DN de base). CORP autorise la connexion sous la forme CORP\\user." },
        ] },
    { title: "Appartenance aux espaces via les groupes", hint: "La personne propriétaire d’un projet associe un groupe de l’annuaire : ses membres deviennent membres de l’espace. Lorsque l’annuaire ne peut pas vérifier un groupe pendant la durée d’expiration ci-dessous (annuaire injoignable ou désactivé, groupe supprimé), ses membres perdent cette appartenance jusqu’à la prochaine synchronisation réussie ; l’échec apparaît dans le rapport et dans l’état de santé.", fields: [
            { key: "group_sync_minutes", kind: "number", label: "Intervalle de vérification des groupes, minutes", hint: "0–1440 : rejoindre un groupe ajoute l’appartenance ; le quitter la retire. 0 ne vérifie qu’à la connexion ou avec le bouton." },
            { key: "group_stale_hours", kind: "number", label: "Expiration de l’appartenance sans vérification, heures",
                hint: "0–720, au moins deux périodes de synchronisation plus une heure ; 0 signifie jamais (comme avant). Tant que la synchronisation périodique est désactivée (0 ci-dessus) et que l’annuaire est activé, rien n’expire et la rubrique « État de préparation » affiche un avertissement." },
            { key: "group_max_members", kind: "number", label: "Taille maximale d’un groupe", hint: "1–5000 comptes actifs. Les groupes plus grands ne peuvent pas être associés. Un groupe associé qui dépasse la limite n’est pas vérifié ; l’appartenance est gelée." },
            { key: "project_groups_base", kind: "text", label: "Branche des groupes pour les espaces", placeholder: "OU=Projects,DC=corp,DC=example",
                hint: "Si le champ est vide, tout groupe sous le DN de base est autorisé. Les groupes situés hors de cette branche ne peuvent être ni trouvés ni associés." },
        ] },
    { title: "Session du portail", hint: "Commune à toutes les méthodes de connexion. Les modifications ne mettent pas fin aux sessions existantes. La nouvelle durée s’applique aux prochaines connexions ; le nouveau délai d’inactivité s’applique immédiatement.", fields: [
            { key: "session_days", category: "access", kind: "number", label: "Durée de la connexion, jours", hint: "1–30 : les personnes doivent se reconnecter après cette période ; pas de prolongation." },
            { key: "session_idle_hours", category: "access", kind: "number", label: "Délai d’inactivité, heures", hint: "La session se termine après ce nombre d’heures sans requête. 0 désactive le délai d’inactivité ; maximum 720." },
        ] },
    { title: "Aide à la connexion", hint: "Affichée sur la page de connexion du portail sous « Un problème pour vous connecter ? » et dans les refus liés aux groupes d’accès, pour la connexion par mot de passe comme pour l’authentification unique. Si le champ est vide, elle affiche « Contactez l’assistance informatique de votre entreprise ».", fields: [
            { key: "support_contact", category: "access", kind: "text", label: "Contact d’assistance", placeholder: "Assistance : help@example.com",
                hint: "300 caractères au maximum, sur une seule ligne. Indiquez une adresse e-mail ou un numéro de téléphone d’assistance, sans données personnelles d’un membre du personnel : tout le monde peut le lire sur la page de connexion sans se connecter." },
        ] },
    { title: "Limites de connexions échouées", hint: "Les échecs d’une adresse sont comptés dans la fenêtre de temps récente. Les échecs consécutifs d’un compte suivent AD : le compteur est remis à zéro lorsque la fenêtre est écoulée depuis le dernier échec. À la limite, la connexion est suspendue avec « réessayez dans N minutes », sans contacter l’annuaire. Un compte a un seul compteur, quel que soit le format du nom (nom court, e-mail ou nom de domaine). Les tentatives sans réponse de l’annuaire comptent aussi. Redémarrer la mémoire ne remet pas les compteurs à zéro. Les modifications prennent effet immédiatement, sans redémarrage.", fields: [
            { key: "failure_window_minutes", kind: "number", label: "Fenêtre des connexions échouées, minutes",
                hint: "5–1440. Au moins aussi longue que la fenêtre de réinitialisation du compteur de mots de passe incorrects d’AD. Tant que l’équipe informatique n’a pas fourni le seuil et la fenêtre de verrouillage d’AD, utilisez 30 minutes et deux échecs par compte." },
            { key: "max_failures_per_login", kind: "number", label: "Par compte",
                hint: "1–20 échecs consécutifs. Restez sous le seuil de verrouillage d’AD et gardez des tentatives en réserve pour la personne : au plus T − R, où T est le seuil de verrouillage d’AD et R = max(2, ceil(T/3)). Pour un seuil de 5, utilisez au plus 3 ; pour 10, au plus 6." },
            { key: "max_failures_per_ip", kind: "number", label: "Par adresse", hint: "1–100 par fenêtre." },
        ] },
];

export const LDAP_ENABLED: Messages<typeof en.LDAP_ENABLED> = { key: "enabled", kind: "bool", label: "La connexion au portail avec le compte professionnel est activée",
    hint: "Activez-la une fois les contrôleurs, le compte de service, le DN de base et le groupe d’accès renseignés ; sinon la passerelle refuse l’enregistrement." };

export const TLS_MODES: Messages<typeof en.TLS_MODES> = [
    { value: "ldaps", title: "LDAPS (636)" },
    { value: "starttls", title: "StartTLS (389)" },
    { value: "none", title: "Sans chiffrement" },
];

export const SMTP_SECURITY_MODES: Messages<typeof en.SMTP_SECURITY_MODES> = [
    { value: "starttls", title: "STARTTLS (587)" },
    { value: "tls", title: "TLS (465)" },
    { value: "none", title: "Sans chiffrement" },
];

export const LDAP_STEP_TITLES: Messages<typeof en.LDAP_STEP_TITLES> = {
    config: "paramètres",
    dns: "DNS",
    tcp: "TCP",
    addresses: "adresses",
    tls: "TLS",
    service_bind: "liaison du compte de service",
    base_dn: "DN de base",
    groups: "groupes d’accès",
    user_search: "recherche de la personne",
    user_bind: "vérification du mot de passe",
    group_check: "appartenance aux groupes",
    failure: "échec",
    unexpected: "réponse inattendue",
};

export const TEST_LOGIN_OUTCOMES: Messages<typeof en.TEST_LOGIN_OUTCOMES> = {
    create_card: "La connexion réussira : la fiche de la personne sera créée à la première connexion",
    login: "La connexion réussira : la fiche de la personne a été trouvée",
    not_in_group: "La connexion sera refusée : la personne ne fait partie d’aucun groupe d’accès (ldap.login_groups)",
    no_mail: "La connexion sera refusée : le compte n’a pas d’adresse e-mail, nécessaire comme identifiant dans la mémoire",
    conflict: "La connexion sera refusée : deux fiches de personnes correspondent. Fusionnez-les ou corrigez le matricule ou l’adresse e-mail.",
    person_inactive: "La connexion sera refusée : la fiche de la personne dans la mémoire est désactivée",
    not_found: "Le filtre n’a trouvé aucune entrée",
    ambiguous: "Le filtre a trouvé plus d’une entrée ; la connexion est refusée avant la vérification du mot de passe",
    bad_password: "L’annuaire a rejeté le mot de passe",
    empty_password: "Les mots de passe vides ne sont pas vérifiés",
    account_state: "L’annuaire a refusé la connexion en raison de l’état du compte",
    domain_not_allowed: "Le domaine n’est pas autorisé (ldap.domains)",
    guid_conflict: "La connexion sera refusée : la fiche est déjà liée à un autre compte de l’annuaire",
    guid_link_unconfirmed: "La connexion sera refusée : le lien entre le compte et la fiche n’est pas confirmé",
    ldap_attribute_missing: "La connexion sera refusée : l’annuaire n’a pas fourni l’objectGUID du compte",
};

export const MATCHED_BY: Messages<typeof en.MATCHED_BY> = {
    guid: "par objectGUID (connexion précédente)", guid_confirmed: "par objectGUID issu de l’organigramme, confirmé par le matricule ou l’adresse e-mail",
    guid_restored: "par objectGUID, confirmé par le matricule ou l’adresse e-mail", guid_unconfirmed: "par objectGUID, lien non confirmé",
    employee_id: "par matricule", mail: "par adresse e-mail",
};

export const TEXT: Messages<typeof en.TEXT> = {
  membershipExpiry: "expiration de l’appartenance : heures entières de 0 à 720 ; 0 signifie que l’appartenance issue des groupes de l’annuaire n’expire jamais",
  chooseEncryption: "Choisissez le chiffrement",
  chooseAnEncryptionMode: "Choisissez un mode de chiffrement",
  invalidJSON: (value1: string | number | null | undefined): string => `JSON non valide : ${value1}`,
  aJSONObjectIsRequired: "Un objet JSON est requis : { … }",
  enterANumber: "Saisissez un nombre",
  enterANumber2: "Saisissez un nombre",
  anAccessGroupMemoryUsersIsRequired: "un groupe d’accès (memory-users) est requis ; sans lui, personne ne peut se connecter",
  baseDNIsRequired: "le DN de base est requis",
  theServiceAccountPasswordIsRequired: "le mot de passe du compte de service est requis",
  theServiceAccountDNIsRequired: "le DN du compte de service est requis",
  atLeastOneControllerIsRequired: "au moins un contrôleur est requis",
  theGroupBranchMustBeADN: "la branche des groupes doit être un DN tel que OU=Projects,DC=corp,DC=example ; si elle est vide, tout groupe sous le DN de base est autorisé",
  theGroupBranchMustBeOneLine: "la branche des groupes doit tenir sur une ligne, 1024 caractères au maximum",
  maximumGroupSizeMustBeAnInteger: "la taille maximale d’un groupe doit être un entier de 1 à 5000 personnes",
  groupVerificationMustBeAnIntegerFrom: "la vérification des groupes doit être un entier de 0 à 1440 minutes ; 0 ne vérifie qu’à la connexion ou avec le bouton",
  theFailedSignInWindowMustBe: "la fenêtre des connexions échouées doit être un entier de 5 à 1440 minutes, au moins aussi longue que la fenêtre de verrouillage d’AD",
  attemptsPerLoginMustBeAnInteger: "les tentatives par compte doivent être un entier de 1 à 20 par fenêtre de connexions échouées, sous le seuil de verrouillage d’AD",
  attemptsPerAddressMustBeAnInteger: "les tentatives par adresse doivent être un entier de 1 à 100 par fenêtre de connexions échouées",
  operationTimeoutMustBeSeconds: "le délai d’opération doit être de 1 à 120 secondes",
  connectionTimeoutMustBeSeconds: "le délai de connexion doit être de 1 à 60 secondes",
  attributeMustBeAnLDAPAttributeName: (value1: string | number | null | undefined, value2: string | number | null | undefined): string => `attribut ${value1} : « ${value2} » doit être un nom d’attribut LDAP (lettres latines, chiffres et traits d’union)`,
  isNotADomainExampleComOr: (value1: string | number | null | undefined): string => `« ${value1} » n’est ni un domaine (example.com) ni un nom NetBIOS (CORP)`,
  eachGroupMustBeADNOr: "chaque groupe doit être un DN ou un nom (CN) sur une seule ligne, 1024 caractères au maximum",
  atMostAccessGroups: "20 groupes d’accès au maximum",
  theFilterNeedsAnShortNameOr: "le filtre doit contenir le paramètre {account} (nom court) ou {upn} (nom tel que saisi)",
  theFilterMustBeOneLDAPExpression: "le filtre doit être une seule expression LDAP avec des parenthèses équilibrées",
  baseDNMustLookLikeDCCorp: "le DN de base doit ressembler à DC=corp,DC=example ou OU=Users,DC=corp,DC=example",
  baseDNMustBeOneLineAt: "le DN de base doit tenir sur une ligne, 1024 caractères au maximum",
  theServiceAccountDNMustBeOne: "le DN du compte de service doit tenir sur une ligne, 1024 caractères au maximum",
  theCertificateNameMustBeAHost: "le nom du certificat doit être un nom d’hôte, par exemple dc1.example.test",
  theRootCertificateCouldNotBeParsed: "le certificat racine n’a pas pu être lu : aucun bloc -----BEGIN CERTIFICATE-----",
  withoutEncryptionPasswordsTravelAsPlainText: "sans chiffrement, les mots de passe circulent en clair : acceptez le risque ou choisissez LDAPS ou StartTLS",
  portMustBeAnIntegerFromTo: "le port doit être un entier de 1 à 65535 ; 0 sélectionne la valeur par défaut du mode (636 pour LDAPS, 389 pour StartTLS ou sans chiffrement)",
  isNotAHostNameOrIP: (value1: string | number | null | undefined): string => `« ${value1} » n’est ni un nom d’hôte ni une adresse IP (saisissez le port séparément)`,
  atMostControllers: "8 contrôleurs au maximum",
  noSessionWasCreatedNoPersonS: "Aucune session n’a été créée, aucune fiche de personne n’a été modifiée et aucun mot de passe n’a été stocké",
  memberOfSpaces: (value1: string | number | null | undefined): string => `Membre des espaces : ${value1}`,
  rolesNone: (value1: string | number | null | undefined): string => `Rôles : aucun${value1}`,
  roles: (value1: string | number | null | undefined): string => `Rôles : ${value1}`,
  defaultPermissions: (value1: string | number | null | undefined): string => `Autorisations par défaut : ${value1}`,
  thePreviousDirectoryLinkWasDisabledSign: "L’ancien lien avec l’annuaire était désactivé ; la connexion le rétablira",
  theCardSLoginWillChangeTo: (value1: string | number | null | undefined): string => `L’identifiant de la fiche deviendra ${value1} (l’adresse e-mail de l’annuaire a changé)`,
  noPersonSCardExistsOneWill: "Aucune fiche de personne n’existe ; une sera créée à la première connexion",
  cardMatched: (value1: string | number | null | undefined, value2: string | number | null | undefined): string => `Fiche : ${value1}, trouvée ${value2}`,
  matchingCardsConflict: (value1: string | number | null | undefined): string => `Fiches correspondantes : ${value1} ; conflit`,
  none: "aucun",
  matchingAccessGroups: (value1: string | number | null | undefined): string => `Groupes d’accès correspondants : ${value1}`,
  noEmail: "pas d’adresse e-mail",
  fromFullName: "— (d’après le nom complet)",
  memoryLoginEmailFullNameGivenName: (value1: string | number | null | undefined, value2: string | number | null | undefined, value3: string | number | null | undefined, value4: string | number | null | undefined, value5: string | number | null | undefined): string => `Identifiant dans la mémoire (e-mail) : ${value1} ; nom complet : ${value2} ; prénom : ${value3} ; département : ${value4} ; matricule : ${value5}`,
  directoryRecord: (value1: string | number | null | undefined): string => `Entrée de l’annuaire : ${value1}`,
  adSubcodeThePersonSeesOnlyIncorrect: (value1: string | number | null | undefined, value2: string | number | null | undefined): string => `Sous-code AD ${value1}${value2} (la personne voit seulement « identifiant ou mot de passe incorrect »)`,
  notSpecified: "non précisé",
  outcome: (value1: string | number | null | undefined): string => `Résultat : ${value1}`,
  membershipExpiryTooShort: (value1: string | number | null | undefined, value2: string | number | null | undefined, value3: string | number | null | undefined): string => `l’expiration de l’appartenance doit couvrir deux périodes de synchronisation plus une heure : ${value1} h est inférieur à 2 × ldap.group_sync_minutes = ${value2} min + 60 min (définissez au moins ${value3} h, ou 0 pour jamais)`,
};
