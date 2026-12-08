// Why a model base URL is refused, as the settings checks say it to the reader (baseUrlProblemText of models/address.ts).
// The error of the model transport (ModelAddressError) keeps its English: it goes to logs and to programs. {detail} is
// the refused host or address (data); {hint} is `unspecifiedHint` or nothing.
import { defineMessages } from "./define.ts";

export const SP_MODEL_ADDRESS = defineMessages("shared.setting-problems-model-address", {
  modelAddress: {
    en: "model address: {problem}{detail}{hint}",
    ru: "адрес модели: {problem}{detail}{hint}",
  },
  detail: {
    en: " ({detail})",
    ru: " ({detail})",
  },
  unspecifiedHint: {
    en: "; 0.0.0.0 and :: are listening addresses, not destinations: use 127.0.0.1 or the service name",
    ru: "; 0.0.0.0 и :: — адреса для приёма подключений, а не назначения: укажите 127.0.0.1 или имя службы",
  },
  notAUrl: {
    en: "not a valid URL (at most 2048 characters; spaces and control characters are not allowed)",
    ru: "некорректный URL (не более 2048 символов; пробелы и управляющие символы недопустимы)",
  },
  scheme: {
    en: "only http:// and https:// addresses are allowed",
    ru: "допустимы только адреса http:// и https://",
  },
  userinfo: {
    en: "a user name or password in the address is not allowed; put the key into the API key field",
    ru: "имя пользователя и пароль в адресе недопустимы; ключ укажите в поле ключа API",
  },
  query: {
    en: "a query string (?…) is not allowed in a base address",
    ru: "строка запроса (?…) в базовом адресе недопустима",
  },
  fragment: {
    en: "a fragment (#…) is not allowed in a base address",
    ru: "фрагмент (#…) в базовом адресе недопустим",
  },
  path: {
    en: "the path must not contain '.' or '..' segments, backslashes or encoded slashes",
    ru: "путь не должен содержать сегменты '.' и '..', обратные косые черты и закодированные косые черты",
  },
  host: {
    en: "the address has no host",
    ru: "в адресе нет узла",
  },
  port: {
    en: "the port must be between 1 and 65535",
    ru: "порт должен быть от 1 до 65535",
  },
  refusedAddress: {
    en: "this address is never allowed for a model (link-local, cloud metadata, unspecified, multicast, broadcast or reserved)",
    ru: "этот адрес для модели недопустим никогда (link-local, метаданные облака, неопределённый, multicast, broadcast или зарезервированный)",
  },
});
