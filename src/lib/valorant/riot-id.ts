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
