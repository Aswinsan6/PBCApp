/** Turn an HttpErrorResponse into a short message that says what actually went wrong. */
export function describeError(err: any, fallback: string): string {
  const status: number | undefined = err?.status;
  const body = err?.error;

  // Our API: { success:false, message:"..." }
  let detail: string | undefined = typeof body?.message === 'string' ? body.message : undefined;

  // ASP.NET validation / problem details: { title, errors: { Field: ["msg"] } }
  if (!detail && body?.errors && typeof body.errors === 'object') {
    const first = Object.values(body.errors as Record<string, string[]>)[0];
    if (Array.isArray(first) && first.length) detail = first[0];
  }
  if (!detail && typeof body?.title === 'string') detail = body.title;
  if (!detail && typeof body === 'string' && body.length < 200) detail = body;

  if (status === 0) return `${fallback}: cannot reach the server (network, CORS, or file too large). Please try again.`;
  if (status === 413) return `${fallback}: file is too large for the server.`;
  if (status === 401) return `${fallback}: please log in again.`;
  if (status === 403) return `${fallback}: you do not have permission.`;
  if (status === 404) return `${fallback}: this feature is not available on the server yet (HTTP 404).`;
  if (status === 502 || status === 503 || status === 504) return `${fallback}: server is starting up or busy (HTTP ${status}). Wait a minute and retry.`;
  return detail ? `${fallback}: ${detail}${status ? ` (HTTP ${status})` : ''}` : `${fallback}${status ? ` (HTTP ${status})` : ''}`;
}
