export function personToSlug(name = '') {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function matchPersonByParam(allPeople, param) {
  if (!param) return null;
  const decoded = decodeURIComponent(param).trim();
  if (!decoded) return null;
  // Exact match first
  if (allPeople.includes(decoded)) return decoded;
  // Case-insensitive match
  const ci = allPeople.find((p) => p.toLowerCase() === decoded.toLowerCase());
  if (ci) return ci;
  // Interpret as slug
  const slug = decoded.toLowerCase();
  const slugMap = new Map(allPeople.map((p) => [personToSlug(p), p]));
  if (slug === 'carter') return slugMap.get('carter-nole') ?? null;
  if (slugMap.has(slug)) return slugMap.get(slug);
  return null;
}

// Define pairs (or groups) of names whose GIFT contributions should appear on BOTH profiles.
// Each inner array represents a group. Add/edit as needed.
// Example: ["Josh", "Joshua"] would cause gifts attributed to either name to be summed
// and displayed on both Josh and Joshua profiles.
export const GIFT_ALIAS_GROUPS = [
  ["devan", "kyle"],
  ['jack', 'lisa'],
  ['mary', 'vinnie'],
  ['debbie', 'john'],
  ['bill', 'joann'],
  ['patty', 'carmen'],
  ['patrick', 'amanda'],
  ['eric', 'ashley'],
];

export function getGiftAliasGroup(person) {
  if (!person) return [person];
  const lower = person.toLowerCase();
  const match = GIFT_ALIAS_GROUPS.find((grp) => grp.some((n) => n.toLowerCase() === lower));
  if (!match) return [person];
  // Ensure unique & original casing
  const set = new Set(match);
  return Array.from(set);
}
