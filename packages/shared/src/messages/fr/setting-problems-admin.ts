// French (fr) texts of ../setting-problems-admin.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { SP_ADMIN } from "../setting-problems-admin.ts";

export default overlay<typeof SP_ADMIN>()({
  isNotACidrNetworkExample: "« {raw} » n’est pas un réseau CIDR (exemple : 10.20.30.0/24)",
  isWiderThanEnterTheAdministrators: "« {raw} » est plus large que /{widest}. Indiquez le sous-réseau de l’équipe d’administration",
  isNotAUrl: "« {raw} » n’est pas une URL",
  useHttpsOnlyHttpIsFor: "« {raw} » : utilisez uniquement https:// (http est réservé à localhost sur une installation de test)",
  omitTheUsernameAndPasswordFrom: "« {raw} » : retirez le nom d’utilisateur et le mot de passe de l’URL",
  omitTheQueryAndFragment: "« {raw} » : retirez les paramètres de requête et le fragment",
  useAnOriginWithoutAPath: "« {raw} » : utilisez une origine sans chemin ni « / » final (https://host[:port])",
  useTheCanonicalOrigin: "« {raw} » : utilisez l’origine canonique : {origin}",
  theFileTargetAcceptsOnlyFile: "la cible file n’accepte que file_dir",
  fileDirMustBeAnAbsolute: "file_dir doit être un chemin de répertoire absolu, sans « .. » (1024 caractères au maximum)",
  unexpectedFields: "champs inattendus : {extra}",
  hostReceiverHostnameOrAddress: "host : nom d’hôte ou adresse du récepteur",
  portAnIntegerFrom1To: "port : un entier de 1 à 65535",
  caCertTheReceiverSCa: "ca_cert : certificat de l’autorité de certification du récepteur, au format PEM (64 Ko au maximum). Il est obligatoire, car la liste d’autorités par défaut n’est pas utilisée",
  tlsServerNameTheNameOn: "tls_server_name : nom figurant sur le certificat du récepteur",
  enterTheFullGroupDnCn: "« {v} » : indiquez le DN complet du groupe (CN=…,OU=…,DC=…) et non le seul nom",
  enterAGroupNameWithoutCommas: "« {v} » : indiquez un nom de groupe sans virgule (256 caractères au maximum) ou un DN complet (CN=…,OU=…,DC=…)",
  isNotAnEMailAddress: "« {x} » n’est pas une adresse e-mail",
  callbackUrlPathHttpsPanel: "chemin de l’adresse de retour : {adminOidcCallbackPath} (https://panel{adminOidcCallbackPath})",
  adminPanelHostnameWithoutAScheme: "nom d’hôte de la console d’administration, sans schéma ni port (par exemple admin.example.test, ou localhost sur une installation de test)",
  aLine: "une ligne de texte",
  auditShipObject: "objet : {empty} ou {fileDir} ou {remote}",
  localLoginNotReady: "Vous ne pouvez pas encore désactiver la connexion admin@local. L’état de préparation n’est pas vérifié à l’enregistrement des paramètres : la console d’administration perdrait donc tout moyen de connexion",
  secondSignatureNotReady: "Vous ne pouvez pas encore activer la seconde signature. Elle n’est pas reliée aux actions conditionnelles ni à l’enregistrement des paramètres",
});
