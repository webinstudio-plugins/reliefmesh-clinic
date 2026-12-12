// A single published exercise bulletin. Each operator deploys a self-contained copy.
// All times are local to the fixed exercise shift. No wall-clock deadlines or clinical advice.
export const bulletin = {
  id: "BAY-14", district: "Meridian Bay", asOf: "14:00", exercise: true,
  scope: "Fictional exercise. No field dispatch, patient data, payments or live municipal feed."
};

export const sectors = [
  { id: "S1", name: "Northgate", hours: 18, corridor: "North Avenue", km: 14, driveMin: 26,
    route: "North Avenue", closure: null, detourMin: 0, flight: true,
    advisory: "Light rain. North approach open." },
  { id: "S2", name: "Eastbank", hours: 3, corridor: "East Bridge", km: 21, driveMin: 34,
    route: "Ridge Road", closure: "East Bridge flooded", detourMin: 18, flight: false,
    advisory: "Heavy rain. Use the ridge detour. Flights suspended." },
  { id: "S3", name: "Westhaven", hours: 7, corridor: "Canal Road", km: 16, driveMin: 28,
    route: "Market Street", closure: "Canal Road underpass flooded", detourMin: 12, flight: true,
    advisory: "Standing water at the underpass. Market Street open." },
  { id: "S4", name: "Southport", hours: 14, corridor: "Harbor Way", km: 25, driveMin: 42,
    route: "Harbor Way", closure: null, detourMin: 0, flight: true,
    advisory: "Cloudy. Port access open." }
];

export const cargoes = [
  { id: "insulin", name: "Insulin", unit: "vials", cold: "2–8°C", perKg: 10 },
  { id: "vaccines", name: "Vaccines", unit: "doses", cold: "2–8°C", perKg: 20 },
  { id: "plasma", name: "Blood plasma", unit: "packs", cold: "−20°C", perKg: 4 },
  { id: "antivenom", name: "Antivenom", unit: "vials", cold: "2–8°C", perKg: 8 }
];

export const area = id => sectors.find(s => s.id === id);
export const product = id => cargoes.find(c => c.id === id);
export const risk = hours => hours <= 4 ? "Critical" : hours < 10 ? "Watch" : "Stable";
export const nameOf = id => `Sector ${id.slice(1)} · ${area(id).name}`;
export const dollars = cents => `$${(cents / 100).toFixed(2)}`;
export const refused = (field, reason) => ({ ok: false, field, reason });
export const copy = data => structuredClone(data);
export const enumField = (ids, description) => ({ type: "string", enum: ids, description });
export const sectorField = enumField(sectors.map(s => s.id), "Sector ID from the regional bulletin or visitor.");
export const cargoField = enumField(cargoes.map(c => c.id), "Cargo ID chosen by the visitor.");
export const integerField = (description, minimum, maximum) => ({ type: "integer", minimum, maximum, description });
export const versionField = integerField("Latest stateVersion from the required read this turn.", 1, 1000000);
export const amountField = label => integerField(label + " in whole USD cents from that read.", 0, 100000000);
export const schema = (properties, required = Object.keys(properties)) =>
  ({ type: "object", properties, required, additionalProperties: false });
export const textField = (description, maxLength = 64) => ({ type: "string", minLength: 1, maxLength, description });
export const hasOnly = (value, keys) => !!value && typeof value === "object" && !Array.isArray(value)
  && Object.keys(value).every(key => keys.includes(key));

export const siteNames = {clinic: "ClinicPulse", freight: "ColdFreight", grid: "GridWatch"};
export const networkNames = {clinic: "clinicpulse", freight: "coldfreight", grid: "gridwatch"};
export const live = Object.fromEntries(Object.keys(siteNames).map(site =>
  [site, `https://webinstudio-plugins.github.io/reliefmesh-${site}/`]));
export const loopback = { clinic: "http://127.0.0.1:8080/", freight: "http://localhost:8081/", grid: "http://[::1]:8083/" };
export const isLoopback = url => ["127.0.0.1", "localhost", "[::1]"].includes(new URL(url).hostname);
// No URL parameters, model text or stored profile may supply a new peer destination.
export function addresses(url = import.meta.url) {
  return isLoopback(url) && !new URL(url).pathname.includes("/reliefmesh-") ? loopback : live;
}
export function pageLinks(site, url = import.meta.url) {
  const urls = addresses(url);
  return Object.fromEntries(Object.keys(urls).filter(key => key !== site).map(key => [siteNames[key], urls[key]]));
}
