// Liens vidéo reconnus par le wiki : YouTube (mode « nocookie »), Vimeo, Loom, fichiers .mp4 et .webm.

export type WikiVideo = { player: "iframe" | "file"; src: string; title: string };

type Provider = { name: string; pattern: RegExp; embed: (id: string) => string };

const PROVIDERS: readonly Provider[] = [
  {
    name: "YouTube",
    pattern: /^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/i,
    embed: (id) => `https://www.youtube-nocookie.com/embed/${id}`,
  },
  {
    name: "Vimeo",
    pattern: /^https?:\/\/(?:www\.)?vimeo\.com\/(\d+)/i,
    embed: (id) => `https://player.vimeo.com/video/${id}`,
  },
  {
    name: "Loom",
    pattern: /^https?:\/\/(?:www\.)?loom\.com\/share\/([\da-f]+)/i,
    embed: (id) => `https://www.loom.com/embed/${id}`,
  },
];

const VIDEO_FILE = /\.(?:mp4|webm)(?:[?#]\S*)?$/i;

/** Lecteur à afficher pour une adresse (déjà jugée sûre), ou `null` si ce n'est pas une vidéo connue. */
export function toVideo(url: string, label?: string): WikiVideo | null {
  for (const provider of PROVIDERS) {
    const match = provider.pattern.exec(url);
    if (match) return { player: "iframe", src: provider.embed(match[1]), title: label ?? `Vidéo ${provider.name}` };
  }
  if (VIDEO_FILE.test(url)) return { player: "file", src: url, title: label ?? "Vidéo" };
  return null;
}
