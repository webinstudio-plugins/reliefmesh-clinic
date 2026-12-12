import { copy, refused } from "./region.js";

// Store a short log of accepted operations in this tab. Replay uses the same validation
// as the live page. A public bridge never attaches browser storage. It starts fresh.
export class Desk {
  stateVersion = 1;
  #events = [];
  #storage;
  #key;
  #listener;
  #restoring = false;

  onChange(listener) { this.#listener = listener; }

  attach(storage, key, methods) {
    this.#storage = storage;
    this.#key = "reliefmesh.v1.BAY14." + key;
    this.#restoring = true;
    try {
      const saved = JSON.parse(storage.getItem(this.#key) || "[]");
      if (Array.isArray(saved)) {
        for (const event of saved) {
          if (!methods.includes(event?.method) || !this[event.method](event.args)?.ok) break;
        }
      }
    } catch { /* A disabled or malformed session store leaves the page usable. */ }
    finally { this.#restoring = false; }
    return this;
  }

  checkVersion(version) {
    return version !== this.stateVersion
      ? refused("expectedVersion", "This desk changed. Get a fresh review before confirming.")
      : null;
  }

  changed(method, args, receipt) {
    this.stateVersion++;
    this.#events.push({ method, args: copy(args) });
    if (!this.#restoring) {
      try { this.#storage?.setItem(this.#key, JSON.stringify(this.#events)); }
      catch { /* The current in-memory ledger still works if storage is unavailable. */ }
      this.#listener?.(method);
    }
    return copy({ ok: true, stateVersion: this.stateVersion, ...receipt });
  }

  unchanged(receipt) {
    return copy({ ok: true, stateVersion: this.stateVersion, ...receipt });
  }
}

export function session(desk, key, methods) {
  if (typeof window !== "undefined") {
    try { desk.attach(window.sessionStorage, key, methods); }
    catch { /* Privacy settings may prohibit access to sessionStorage. */ }
  }
  return desk;
}
