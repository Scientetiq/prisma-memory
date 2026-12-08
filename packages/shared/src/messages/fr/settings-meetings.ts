// French (fr) texts of ../settings-meetings.ts. Placeholders and setting keys stay as in the table.
import { overlay } from "../../i18n-overlay.ts";
import type { M } from "../settings-meetings.ts";

export default overlay<typeof M>()({
  consent_version: "Version du texte de consentement des participants : une réunion n’est acceptée qu’avec consent.version égal à cette valeur. Modifiez-la en même temps que le texte : la version précédente cesse d’être acceptée. v0 : un brouillon tant que vos équipes juridique et RH n’ont pas approuvé le texte",
  consent_text: "Texte de consentement que l’expéditeur d’une réunion confirme en cochant une case (un service de transcription, un agent, un script) ; un agent le voit dans la réponse 400 et sur GET /api/v1/meetings/consent",
  upload_ticket_ttl_sec: "Pendant combien de secondes un lien d’import de réunion à usage unique fonctionne (POST /api/v1/meetings/uploads, outil memory_meeting_upload) : ensuite le lien n’accepte plus de fichier (404) et l’agent en demande un nouveau",
  upload_max_mb: "Taille maximale d’une transcription par lien à usage unique, en Mo (1–50) : s’applique aux liens émis après l’enregistrement ; au-delà, 413, et le lien n’est pas consommé",
  notify_participants: "E-mail aux personnes qui participent à une réunion : pour une nouvelle réunion, aux participants reconnus sauf à la personne qui l’organise ; quand la personne qui l’organise ajoute quelqu’un, à cette personne. Titre, date, personne qui organise et un lien, sans le texte de la réunion. Envoyé seulement quand les e-mails sont activés (smtp.enabled)",
});
