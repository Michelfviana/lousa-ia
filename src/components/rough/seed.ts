import rough from "roughjs";

export const roughGenerator = rough.generator();

/** Deterministic positive 31-bit seed from a string id (FNV-1a). */
export function seedFromId(id: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0) % 2147483646 + 1;
}
