import { animationsEnabled } from "../../services/animationPreference";
// Keep row geometry stable for scroll alignment and rapid taps on delete.
export function animateProgramEdit(list: HTMLElement, removedAt?: number) {
  if (!animationsEnabled.value) return;
  const names = Array.from(
    list.querySelectorAll<HTMLElement>(
      ".instruction-row:has(> .danger-action) .instruction-name",
    ),
  );
  const adding = removedAt === undefined;
  const affected = adding ? names.slice(-1) : names.slice(removedAt);
  const viewport = list.getBoundingClientRect();
  for (const name of affected) {
    const rect = name.getBoundingClientRect();
    if (rect.bottom <= viewport.top || rect.top >= viewport.bottom) continue;
    name.getAnimations().forEach((animation) => animation.cancel());
    name.animate(
      adding
        ? [
            { opacity: 0.55, scale: "0.94" },
            { opacity: 1, scale: "1.025", offset: 0.65 },
            { opacity: 1, scale: "1" },
          ]
        : [
            { translate: "0 16%", opacity: 0.65 },
            { translate: "0 0", opacity: 1 },
          ],
      { duration: adding ? 185 : 145, easing: "ease-out" },
    );
  }
}
