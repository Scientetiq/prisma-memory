import { redirect } from "next/navigation";

/** The old address of the page from outside: "Connect an agent" is one page now. Nothing of the request is passed on,
 *  so a query can never pick a way or carry an address into the page. */
export default function ExternalPage(): never {
  redirect("/connect");
}
