import { onScopeDispose, ref } from "vue";

export function classroomSave(key: string, practice: boolean) {
  const issue = ref<"conflict" | "failed" | null>(null);
  let baseline: string | null | undefined;
  function read() {
    if (practice) return null;
    try {
      baseline = localStorage.getItem(key);
      return baseline ?? localStorage.getItem("robot-rescue:classroom:v1");
    } catch {
      issue.value = "failed";
      return null;
    }
  }
  function current() {
    const raw = localStorage.getItem(key);
    if (raw !== (baseline ?? null)) issue.value = "conflict";
    return issue.value !== "conflict";
  }
  function changed(event: StorageEvent) {
    if (event.key !== key && event.key !== null) return;
    try {
      current();
    } catch {
      failed();
    }
  }
  function failed() {
    if (issue.value !== "conflict") issue.value = "failed";
  }
  // An immediate refresh can interrupt an outstanding Web Locks request.
  let pending: (() => string) | undefined;
  function flush() {
    const snapshot = pending;
    pending = undefined;
    if (!snapshot) return;
    try {
      if (!current()) return;
      const next = snapshot();
      localStorage.setItem(key, next);
      baseline = next;
      issue.value = null;
    } catch {
      failed();
    }
  }
  if (!practice && typeof window !== "undefined") {
    window.addEventListener("storage", changed);
    window.addEventListener("pagehide", flush);
    onScopeDispose(() => {
      window.removeEventListener("storage", changed);
      window.removeEventListener("pagehide", flush);
    });
  }
  function save(snapshot: () => string) {
    if (practice || issue.value === "conflict") return;
    if (pending) {
      pending = snapshot;
      return;
    }
    pending = snapshot;
    try {
      if (typeof navigator !== "undefined" && navigator.locks)
        void navigator.locks.request(key, flush).catch(() => {
          pending = undefined;
          failed();
        });
      else flush();
    } catch {
      pending = undefined;
      failed();
    }
  }
  return { read, save, issue };
}
