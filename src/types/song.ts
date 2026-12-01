export const songSectionTypes = [
  { code: "intro", label: "Intro", color: "bg-teal-900" },
  { code: "estrofa", label: "Estrofa", color: "bg-gray-800" },
  { code: "coro", label: "Coro", color: "bg-yellow-900" },
  { code: "puente", label: "Puente", color: "bg-blue-900" },
  { code: "instrumental", label: "Instrumental", color: "bg-gray-700" },
  { code: "solo", label: "Solo", color: "bg-rose-900" },
  { code: "otro", label: "Otro", color: "bg-purple-900" },
] as const;

export interface SongSection {
  id: string;
  type: (typeof songSectionTypes)[number]["code"];
  content: string;
  color?: string;
  number?: number;
}

export type SongData = SongSection[];

export function getSongSectionColor(section: SongSection): string {
  return (
    section.color ||
    songSectionTypes.find(({ code }) => code === section.type)?.color ||
    "bg-gray-800"
  );
}
