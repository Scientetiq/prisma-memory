// Every /api path that no route handler serves: the same bare 404 the role gate of the route handlers gives
// (lib/web-role.ts roleRefusal), so a refused route and a route that does not exist cannot be told apart. The missing
// page is never rendered under /api, and no request header reaches it from here.
import { notFoundResponse } from "@/lib/web-role";

const missing = async (): Promise<Response> => notFoundResponse();

export const GET = missing;
export const HEAD = missing;
export const POST = missing;
export const PUT = missing;
export const PATCH = missing;
export const DELETE = missing;
export const OPTIONS = missing;
