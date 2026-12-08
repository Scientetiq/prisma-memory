// German problems of the admin settings values (admin-settings.ts) (table ../setting-problems-admin.ts).
import { overlay } from "../../i18n-overlay.ts";
import type { SP_ADMIN } from "../setting-problems-admin.ts";

export default overlay<typeof SP_ADMIN>()({
  isNotACidrNetworkExample: "„{raw}“ ist kein CIDR-Netz (Beispiel: 10.20.30.0/24)",
  isWiderThanEnterTheAdministrators: "„{raw}“ ist weiter gefasst als /{widest}. Geben Sie das Subnetz der Administration ein",
  isNotAUrl: "„{raw}“ ist keine URL",
  useHttpsOnlyHttpIsFor: "„{raw}“: nur https:// verwenden (http ist in einer Testinstallation nur für localhost gedacht)",
  omitTheUsernameAndPasswordFrom: "„{raw}“: Benutzername und Passwort aus der URL entfernen",
  omitTheQueryAndFragment: "„{raw}“: Query und Fragment weglassen",
  useAnOriginWithoutAPath: "„{raw}“: einen Origin ohne Pfad und ohne abschließendes „/“ verwenden (https://host[:port])",
  useTheCanonicalOrigin: "„{raw}“: den kanonischen Origin verwenden — {origin}",
  theFileTargetAcceptsOnlyFile: "Das Ziel file akzeptiert nur file_dir",
  fileDirMustBeAnAbsolute: "file_dir muss ein absoluter Verzeichnispfad ohne „..“ sein (bis zu 1024 Zeichen)",
  unexpectedFields: "unerwartete Felder: {extra}",
  hostReceiverHostnameOrAddress: "host: Hostname oder Adresse des Empfängers",
  portAnIntegerFrom1To: "port: eine ganze Zahl von 1 bis 65535",
  caCertTheReceiverSCa: "ca_cert — das CA-Zertifikat des Empfängers im PEM-Format (bis zu 64 KB). Es ist erforderlich, weil die Standardliste der CAs nicht verwendet wird",
  tlsServerNameTheNameOn: "tls_server_name — der Name im Zertifikat des Empfängers",
  enterTheFullGroupDnCn: "„{v}“: den vollständigen DN der Gruppe (CN=…,OU=…,DC=…) statt nur des Namens eingeben",
  enterAGroupNameWithoutCommas: "„{v}“: einen Gruppennamen ohne Kommas (bis zu 256 Zeichen) oder einen vollständigen DN (CN=…,OU=…,DC=…) eingeben",
  isNotAnEMailAddress: "„{x}“ ist keine E-Mail-Adresse",
  callbackUrlPathHttpsPanel: "Pfad der Callback-URL: {adminOidcCallbackPath} (https://panel{adminOidcCallbackPath})",
  adminPanelHostnameWithoutAScheme: "Hostname der Admin-Konsole ohne Schema und Port (zum Beispiel admin.example.test oder localhost in einer Testinstallation)",
  aLine: "eine Zeile",
  auditShipObject: "object: {empty} oder {fileDir} oder {remote}",
  localLoginNotReady: "Die Anmeldung als admin@local lässt sich noch nicht ausschalten. Beim Speichern der Einstellungen wird die Bereitschaft nicht geprüft, daher würde die Admin-Konsole den Zugang verlieren",
  secondSignatureNotReady: "Die Gegenzeichnung lässt sich noch nicht einschalten. Sie ist weder mit bedingten Aktionen noch mit dem Speichern von Einstellungen verbunden",
});
