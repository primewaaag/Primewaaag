/** "Name#TAG" -> { name, tag }. Riot names are 3-16 characters, tags 3-5 letters or digits. */
export function parseRiotId(raw: string | null | undefined) {
  const s = (raw ?? "").trim();
  const at = s.lastIndexOf("#");
  if (at < 1) return null;
  const name = s.slice(0, at).trim();
  const tag = s.slice(at + 1).trim();
  if (name.length < 3 || name.length > 16 || !/^[\p{L}\p{N}]{3,5}$/u.test(tag)) return null;
  return { name, tag };
}

/** Player page path: /valorant/Name-TAG. Tags are letters and digits only, so the last "-" splits it. */
export function playerPath(name: string, tag: string) {
  return `/valorant/${encodeURIComponent(`${name}-${tag}`)}`;
}

/** The reverse of playerPath's last segment. Safe on both encoded and decoded input. */
export function parsePlayerSlug(raw: string) {
  let slug = raw;
  try {
    slug = decodeURIComponent(raw);
  } catch {}
  const at = slug.lastIndexOf("-");
  return at < 1 ? null : parseRiotId(`${slug.slice(0, at)}#${slug.slice(at + 1)}`);
}
