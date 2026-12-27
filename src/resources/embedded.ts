// The USB build supplies the bytes in the HTML, without a server or worker.
const files = (
  globalThis as typeof globalThis & {
    classroomFiles?: Record<string, string>;
  }
).classroomFiles;
export const embedded = Boolean(files);
const urls = new Map<string, string>();

export function resourceUrl(path: string, base = import.meta.env.BASE_URL) {
  if (!files) return base + "assets/" + path;
  const cached = urls.get(path);
  if (cached) return cached;
  const data = files[path];
  if (!data) throw new Error("Missing embedded asset: " + path);
  const type = path.endsWith(".webp") ? "image/webp" : "image/png";
  // Keep path-based CSS selectors working without repeating base64 in the DOM.
  const url = path.endsWith(".wav")
    ? "data:audio/wav;base64," + data
    : URL.createObjectURL(
        new Blob([Uint8Array.from(atob(data), (c) => c.charCodeAt(0))], {
          type,
        }),
      ) +
      "#/" +
      path;
  urls.set(path, url);
  return url;
}
