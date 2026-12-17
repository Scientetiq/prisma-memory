import { redirect } from "next/navigation";

/** /external redirects to "Connect an agent", the one page for connecting agents. Nothing of the request is passed on,
 *  so a query can never pick a way or carry an address into the page. */
export default function ExternalPage(): never {
  redirect("/connect");
}
