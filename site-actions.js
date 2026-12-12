import { App } from "./js/app.js";
import { publicReads } from "./js/reads.js";
import { amountField, cargoField, enumField, integerField, schema, sectorField, textField, versionField } from "./shared/region.js";

const selection = { sector: sectorField, cargo: cargoField, units: integerField("Whole units requested by the visitor.", 1, 600) };
const review = { expectedVersion: versionField, expectedUnitCents: amountField("unitCents"), expectedTotalCents: amountField("totalCents") };

export function registerActions(actions) {
  for (const read of publicReads(App.page)) actions.register(read);
  actions.register({
    name: "get_dispatch_ledger", effect: "read",
    description: "Read this tab's tickets, statuses, charges, cancellation fee and desk stateVersion. Call each turn and before cancelling. Latest 25 by default. Use one ID or page.",
    inputSchema: schema({ orderId:textField("Optional exact ticket ID from this tab.",24), page:integerField("Optional page, 1 is latest.",1,1000000) }, []),
    execute: args => App.page.getDispatchLedger(args)
  });
  actions.register({
    name: "preview_dispatch_order", effect: "read",
    description: "Read a fresh Central Depot allocation quote for the requested sector, product and units each turn. Includes weight, quoteId, unitCents, totalCents and stateVersion. No reservation or freight fee.",
    inputSchema: schema(selection), execute: args => App.page.previewDispatchOrder(args)
  });
  actions.register({
    name: "flag_priority_need", effect: "write",
    description: "Call only when the visitor asks to set or clear a priority request. Sets the total requested units including inbound stock. Returns previous and outstanding units. Does not dispatch.",
    inputSchema: schema({ ...selection, units: integerField("Total units requested. Zero removes the flag.", 0, 600) }),
    execute: args => App.page.flagPriorityNeed(args)
  });
  actions.register({
    name: "set_sector_filter", effect: "write",
    description: "Call only when the visitor asks to change the inventory view. Show one sector or all, returning the selection. No stock change.",
    inputSchema: schema({ sector: enumField(["all", ...sectorField.enum], "Requested sector or all to reset.") }),
    execute: args => App.page.setSectorFilter(args)
  });
  actions.register({
    name: "commit_emergency_dispatch", effect: "irreversible",
    description: "Only when the visitor asks to commit a depot ticket with sector, product and units. First call website_preview_dispatch_order in this turn and wait. Copy the quote ID, version, unit and total exactly. Browser confirmation reserves stock in this tab, never a courier. Returns ticket or refusal.",
    inputSchema: schema({ ...selection, quoteId: textField("Exact quoteId from the new preview."), ...review }),
    execute: args => App.page.commitEmergencyDispatch(args)
  });
  actions.register({
    name: "cancel_dispatch_order", effect: "irreversible",
    description: "Only when the visitor asks to cancel an exact ticket. First call website_get_dispatch_ledger this turn and wait. Copy the ledger version, ticket costs and fee. Browser confirmation releases stock and records cancellation. Courier bookings are separate.",
    inputSchema: schema({ orderId: textField("Exact visitor-selected ticket ID from the ledger.", 24), ...review, expectedFeeCents: amountField("feeCents") }),
    execute: args => App.page.cancelDispatchOrder(args)
  });
}
