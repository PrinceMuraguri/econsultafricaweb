export const POLLS_BASE = "/polls";
export function pPath(path: string) {
  if (!path || path === "/") return POLLS_BASE;
  return `${POLLS_BASE}${path.startsWith("/") ? path : `/${path}`}`;
}
