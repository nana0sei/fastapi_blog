import { getSession } from "@/lib/session";

/** Clears the session cookie. The JWT itself stays valid until it expires (FastAPI has no revocation). */
export async function POST() {
  const session = await getSession();
  session.destroy();
  return new Response(null, { status: 204 });
}
