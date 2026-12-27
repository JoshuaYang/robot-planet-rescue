import { embedded } from "../resources/embedded";
import { ref } from "vue";

type Status = "unsupported" | "installing" | "ready" | "failed" | "previous";
export const offlineStatus = ref<Status>(embedded ? "ready" : "unsupported");

function check(worker: ServiceWorker, repair: boolean) {
  return new Promise<boolean>((resolve) => {
    const { port1, port2 } = new MessageChannel();
    const finish = (ok: boolean) => {
      clearTimeout(timeout);
      port1.close();
      resolve(ok);
    };
    const timeout = setTimeout(() => finish(false), repair ? 60000 : 5000);
    port1.onmessage = (event) => finish(event.data === true);
    worker.postMessage({ type: "classroom-cache", repair }, [port2]);
  });
}

let attempt = 0;
async function verify(repair = false, failedUpdate = false) {
  const id = ++attempt;
  const worker = navigator.serviceWorker.controller;
  const complete = worker && (await check(worker, repair).catch(() => false));
  if (id !== attempt || worker !== navigator.serviceWorker.controller) return;
  offlineStatus.value = complete
    ? failedUpdate
      ? "previous"
      : "ready"
    : "failed";
}

export function checkOffline() {
  if (!embedded && offlineStatus.value === "ready") void verify();
}
const observed = new WeakSet<ServiceWorker>();
function observe(worker: ServiceWorker) {
  if (observed.has(worker)) return;
  observed.add(worker);
  ++attempt;
  offlineStatus.value = "installing";
  const changed = () => {
    if (worker.state === "redundant" || worker.state === "activated") {
      worker.removeEventListener("statechange", changed);
      void verify(false, worker.state === "redundant");
    }
  };
  worker.addEventListener("statechange", changed);
  changed();
}
let registration: ServiceWorkerRegistration | undefined;

export async function prepareOffline(retry = false) {
  if (embedded || !import.meta.env.PROD || !("serviceWorker" in navigator))
    return;
  const sw = navigator.serviceWorker;
  offlineStatus.value = "installing";
  try {
    if (!registration || (!registration.active && !registration.installing)) {
      registration = await sw.register(`${import.meta.env.BASE_URL}sw.js`);
      const current = registration;
      current.onupdatefound = () => {
        if (current.installing) observe(current.installing);
      };
      sw.oncontrollerchange = () => void verify();
    } else if (retry) {
      await registration.update();
    }
    const worker = registration.installing ?? registration.waiting;
    if (worker) observe(worker);
    else if (registration.active?.state === "activating")
      observe(registration.active);
    else await verify(retry);
  } catch {
    await verify(retry, true);
  }
}
