// French (fr) texts of ../setting-problems-model-address.ts. Placeholders, setting keys, codes and file names stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { SP_MODEL_ADDRESS } from "../setting-problems-model-address.ts";

export default overlay<typeof SP_MODEL_ADDRESS>()({
  modelAddress: "adresse du modèle : {problem}{detail}{hint}",
  detail: " ({detail})",
  unspecifiedHint: " ; 0.0.0.0 et :: sont des adresses d’écoute, pas des destinations : utilisez 127.0.0.1 ou le nom du service",
  notAUrl: "URL non valide (2048 caractères au maximum ; les espaces et les caractères de contrôle ne sont pas autorisés)",
  scheme: "seules les adresses http:// et https:// sont autorisées",
  userinfo: "un nom d’utilisateur ou un mot de passe dans l’adresse n’est pas autorisé ; placez la clé dans le champ de la clé d’API",
  query: "une chaîne de requête (?…) n’est pas autorisée dans une adresse de base",
  fragment: "un fragment (#…) n’est pas autorisé dans une adresse de base",
  path: "le chemin ne doit pas contenir de segments « . » ou « .. », de barres obliques inverses ni de barres obliques encodées",
  host: "l’adresse n’a pas d’hôte",
  port: "le port doit être compris entre 1 et 65535",
  refusedAddress: "cette adresse n’est jamais autorisée pour un modèle (adresse de lien local, métadonnées de cloud, adresse non spécifiée, multicast, diffusion générale ou adresse réservée)",
});
