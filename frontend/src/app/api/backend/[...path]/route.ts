import { BACKEND_URL, getSession, validToken } from "@/lib/session";

/**
 * Same-origin proxy to FastAPI's `/api/*`. The browser never sees the JWT:
 * it lives in the encrypted session cookie and is attached here.
 */
async function proxy(
  request: Request,
  { params }: RouteContext<"/api/backend/[...path]">,
) {
  const { path } = await params;
  const { search } = new URL(request.url);
  const target = `${BACKEND_URL}/api/${path.map(encodeURIComponent).join("/")}${search}`;

  const session = await getSession();
  const token = validToken(session);
  // Expired or partial session: drop it so the cookie doesn't linger
  if (!token && session.accessToken) session.destroy();

  const headers = new Headers();
  for (const name of ["accept", "content-type"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const hasBody = request.method !== "GET" && request.method !== "HEAD";

  let response: Response;
  try {
    response = await fetch(target, {
      method: request.method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
      cache: "no-store",
      redirect: "manual",
    });
  } catch {
    return Response.json(
      { detail: "Can't reach the API." },
      { status: 503, headers: { "X-Backend-Unreachable": "1" } },
    );
  }

  // FastAPI rejected our token (expired, revoked secret, deleted user): sign out
  if (response.status === 401 && token) session.destroy();

  const responseHeaders = new Headers();
  const contentType = response.headers.get("content-type");
  if (contentType) responseHeaders.set("content-type", contentType);

  return new Response(response.status === 204 ? null : response.body, {
    status: response.status,
    headers: responseHeaders,
  });
}

export {
  proxy as GET,
  proxy as POST,
  proxy as PUT,
  proxy as PATCH,
  proxy as DELETE,
};
