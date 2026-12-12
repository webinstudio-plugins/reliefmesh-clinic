// Public exercise data only. A new bridge imports business code, never the page
// singleton, tab storage, application UI or any binding operation.
import { Clinic } from "../js/clinic.js";
import { publicReads } from "../js/reads.js";

export function registerActions(actions) {
  const snapshot = new Clinic();
  for (const read of publicReads(snapshot, true)) {
    actions.register({ ...read, effect: "read", availability: "bridge", callerOrigins: ["*"] });
  }
}
