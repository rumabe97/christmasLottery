/** Liveness for the host and the smoke check: the server answers. Public, holds nothing. */
export function GET() {
  return Response.json({ status: 'ok' });
}
