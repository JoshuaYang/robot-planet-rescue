import type { GemId } from "./model";

export const energyGems = [
  "command",
  "sequence",
  "loop",
  "condition",
  "debug",
] as const;
export type FlightPhase = "loading" | "countdown" | "liftoff" | "success";
export interface Flight {
  readonly phase: FlightPhase;
  readonly installed: readonly GemId[];
  readonly assisted: readonly GemId[];
}
export const freshFlight = (): Flight => ({
  phase: "loading",
  installed: [],
  assisted: [],
});

export function hasAllGems(earned: readonly GemId[]) {
  return energyGems.every((gem) => earned.includes(gem));
}

export function availableEnergy(earned: readonly GemId[], flight: Flight) {
  return energyGems.filter(
    (gem) => earned.includes(gem) || flight.assisted.includes(gem),
  );
}

export function installGem(
  flight: Flight,
  earned: readonly GemId[],
  gem: GemId,
): Flight {
  if (
    flight.phase !== "loading" ||
    flight.installed.includes(gem) ||
    !availableEnergy(earned, flight).includes(gem)
  )
    return flight;
  return { ...flight, installed: [...flight.installed, gem] };
}

export function authorizeEnergy(
  flight: Flight,
  earned: readonly GemId[],
  gem: GemId,
): Flight {
  if (
    flight.phase !== "loading" ||
    !energyGems.includes(gem) ||
    availableEnergy(earned, flight).includes(gem)
  )
    return flight;
  return { ...flight, assisted: [...flight.assisted, gem] };
}

export function startFlight(flight: Flight, earned: readonly GemId[]): Flight {
  if (
    flight.phase !== "loading" ||
    !energyGems.every(
      (gem) =>
        flight.installed.includes(gem) &&
        availableEnergy(earned, flight).includes(gem),
    )
  )
    return flight;
  return { ...flight, phase: "countdown" };
}

export function advanceFlight(
  flight: Flight,
  event: "ignite" | "finish" | "skip",
): Flight {
  if (event === "ignite" && flight.phase === "countdown")
    return { ...flight, phase: "liftoff" };
  if (
    (event === "finish" && flight.phase === "liftoff") ||
    (event === "skip" &&
      (flight.phase === "countdown" || flight.phase === "liftoff"))
  )
    return { ...flight, phase: "success" };
  return flight;
}

export function restoreFlight(raw: unknown, earned: readonly GemId[]): Flight {
  if (!raw || typeof raw !== "object") return freshFlight();
  const saved = raw as Partial<Record<keyof Flight, unknown>>;
  const assisted = Array.isArray(saved.assisted)
    ? energyGems.filter(
        (gem) =>
          saved.assisted instanceof Array && saved.assisted.includes(gem),
      )
    : [];
  const installed = Array.isArray(saved.installed)
    ? energyGems.filter(
        (gem) =>
          saved.installed instanceof Array &&
          saved.installed.includes(gem) &&
          (earned.includes(gem) || assisted.includes(gem)),
      )
    : [];
  return {
    phase:
      saved.phase === "success" && installed.length === energyGems.length
        ? "success"
        : "loading",
    assisted,
    installed,
  };
}
