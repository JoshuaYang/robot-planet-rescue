import { expect, it } from "vitest";
import {
  advanceFlight,
  authorizeEnergy,
  energyGems,
  freshFlight,
  installGem,
  restoreFlight,
  startFlight,
} from "../../src/domain/flight";

it("requires available energy and exactly five distinct installations before issuing one launch", () => {
  const initial = freshFlight();
  expect(installGem(initial, [], "command")).toBe(initial);
  const ready = energyGems.reduce(
    (state, gem) => installGem(state, energyGems, gem),
    initial,
  );
  expect(installGem(ready, energyGems, "command")).toBe(ready);
  expect(startFlight(ready, [])).toBe(ready);
  const countdown = startFlight(ready, energyGems);
  expect(countdown.phase).toBe("countdown");
  expect(startFlight(countdown, energyGems)).toBe(countdown);
  expect(advanceFlight(countdown, "finish")).toBe(countdown);
  const liftoff = advanceFlight(countdown, "ignite");
  expect(advanceFlight(liftoff, "ignite")).toBe(liftoff);
  expect(advanceFlight(liftoff, "finish").phase).toBe("success");
  expect(advanceFlight(countdown, "skip").phase).toBe("success");
  expect(advanceFlight(ready, "skip")).toBe(ready);
});

it("keeps assisted energy distinct and restores only authorized, distinct installations", () => {
  const student = ["command"] as const;
  const assisted = authorizeEnergy(freshFlight(), student, "loop");
  expect(assisted.assisted).toEqual(["loop"]);
  expect(student).toEqual(["command"]);
  expect(
    restoreFlight(
      {
        phase: "success",
        assisted: ["loop", "loop", "bad"],
        installed: ["loop", "loop", "command", "debug"],
      },
      student,
    ),
  ).toEqual({
    phase: "loading",
    assisted: ["loop"],
    installed: ["command", "loop"],
  });
});

it("resumes only seated gems and never restarts a countdown or liftoff on refresh", () => {
  const partial = restoreFlight(
    { phase: "loading", installed: ["sequence", "command", "sequence"] },
    energyGems,
  );
  expect(partial.installed).toEqual(["command", "sequence"]);
  expect(startFlight(partial, energyGems)).toBe(partial);
  for (const phase of ["countdown", "liftoff"]) {
    const resumed = restoreFlight(
      { phase, installed: [...energyGems] },
      energyGems,
    );
    expect(resumed.phase).toBe("loading");
    expect(resumed.installed).toEqual(energyGems);
    expect(advanceFlight(resumed, "finish")).toBe(resumed);
    expect(startFlight(resumed, energyGems).phase).toBe("countdown");
  }
});
