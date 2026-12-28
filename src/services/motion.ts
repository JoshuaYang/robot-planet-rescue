import { animationsEnabled } from "./animationPreference";
import { gsap } from "gsap";

export function enterShell(element: HTMLElement) {
  if (!animationsEnabled.value) return undefined;
  return gsap.from(element, {
    opacity: 0,
    y: 18,
    duration: 0.5,
    clearProps: "opacity,transform",
  });
}
