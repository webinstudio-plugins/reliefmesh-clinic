import { cargoField, schema, sectorField } from "../shared/region.js";

export function publicReads(page, shared = false) {
  const visibility = shared ? " Public snapshot only." : " Includes this tab's filter and stateVersion.";
  return [
    {
      name: "list_inventory", effect: "read",
      description: "Read exercise inventory by sector and product, on-hand counts, depot availability, USD unit rates, pack weights, priority gaps and partner links. Call each turn for these facts. Filter arguments are independent of the visible table." + visibility,
      inputSchema: schema({ sector: sectorField, cargo: cargoField }, []),
      execute: args => page.listInventory(args, shared)
    },
    {
      name: "check_clinic_status", effect: "read",
      description: "Each turn read one or all clinics for cold-storage hours, risks, open needs, approved routes and partner page links." + visibility,
      inputSchema: schema({ sector: sectorField }, []),
      execute: args => page.checkClinicStatus(args, shared)
    }
  ];
}
