import { area, bulletin, cargoes, copy, dollars, hasOnly, pageLinks, product, refused, risk, sectors } from "../shared/region.js";
import { Desk } from "../shared/store.js";

// Public stock on the shelves and independent allocation pool at Central Depot.
// A ticket reserves the depot's units. Receiving clinics never report undelivered stock.
const onHand = {
  S1: { insulin: 124, vaccines: 240, plasma: 28, antivenom: 22 },
  S2: { insulin: 12, vaccines: 160, plasma: 19, antivenom: 14 },
  S3: { insulin: 68, vaccines: 32, plasma: 24, antivenom: 16 },
  S4: { insulin: 96, vaccines: 184, plasma: 6, antivenom: 18 }
};
const depot = {
  insulin: { quantity: 360, unitCents: 425 },
  vaccines: { quantity: 540, unitCents: 235 },
  plasma: { quantity: 120, unitCents: 1450 },
  antivenom: { quantity: 88, unitCents: 1800 }
};
const selection = ["sector", "cargo", "units"];
const initialNeeds = { "S2.insulin": 40, "S3.vaccines": 80, "S4.plasma": 12 };
const maxUnits = 600;

export class Clinic extends Desk {
  #filter = "all";
  #needs = { ...initialNeeds };
  #orders = [];

  #active(cargo, sector) {
    return this.#orders.reduce((sum, o) => sum + (o.status === "Reserved" && o.cargo === cargo && (!sector || o.sector === sector) ? o.units : 0), 0);
  }

  #depot(cargo) {
    const record = depot[cargo];
    const reserved = this.#active(cargo);
    return { ...product(cargo), ...record, reserved, available: record.quantity - reserved, unitPrice: dollars(record.unitCents) };
  }

  #row(s) {
    const stock = cargoes.map(c => {
      const requested = this.#needs[s.id + "." + c.id] || 0;
      const inbound = this.#active(c.id, s.id);
      return { ...c, onHand: onHand[s.id][c.id], requested, inbound, needed: Math.max(0, requested - inbound) };
    });
    return { sector: s.id, name: s.name, coldStorageHours: s.hours, risk: risk(s.hours), stock };
  }

  listInventory(args = {}, shared = false) {
    if (!hasOnly(args, ["sector", "cargo"]) || (args.sector !== undefined && !area(args.sector))) return refused("sector", "Choose a sector from S1 to S4 or omit it.");
    if (args.cargo !== undefined && !product(args.cargo)) return refused("cargo", "Choose a listed product.");
    const included = item => !args.cargo || item.id === args.cargo;
    const clinics = sectors.filter(s => !args.sector || s.id === args.sector).map(s => {
      const row = this.#row(s);
      row.stock = row.stock.filter(included);
      return row;
    });
    return copy({ ok: true, bulletin, clinics, depot: cargoes.filter(included).map(c => this.#depot(c.id)),
      terms: "Central Depot reserves units at the displayed USD rate. A reservation does not change on-hand counts. Freight is separate.",
      links: pageLinks("clinic"), ...(!shared && { filter: this.#filter, stateVersion: this.stateVersion }) });
  }

  checkClinicStatus(args = {}, shared = false) {
    if (!hasOnly(args, ["sector"]) || (args.sector !== undefined && !area(args.sector))) return refused("sector", "Choose a sector from S1 to S4 or omit it.");
    const clinics = sectors.filter(s => !args.sector || s.id === args.sector).map(s => {
      const { stock, ...details } = this.#row(s);
      return { ...details, priorityNeeds: stock.filter(line => line.needed > 0), clearedRoute: s.route, closure: s.closure };
    });
    return copy({ ok: true, bulletin, clinics, links: pageLinks("clinic"),
      ...(!shared && { filter: this.#filter, stateVersion: this.stateVersion }) });
  }

  getDispatchLedger(args = {}) {
    // Bound the result below the runtime's 64 KB limit, even on a long shift.
    if (!hasOnly(args, ["page", "orderId"]) || (args.page !== undefined && args.orderId !== undefined)) {
      return refused("ledger", "Choose a page or one exact ticket ID.");
    }
    const limit = 25;
    const page = args.page === undefined ? 1 : args.page;
    const pages = Math.max(1, Math.ceil(this.#orders.length / limit));
    if (!Number.isInteger(page) || page < 1 || page > pages) return refused("page", "No matching ledger page.");
    const end = this.#orders.length - (page-1)*limit;
    const orders = args.orderId === undefined
      ? this.#orders.slice(Math.max(0,end-limit),end) : this.#orders.filter(order => order.id === args.orderId);
    if (args.orderId !== undefined && !orders.length) return refused("orderId", "No matching ticket on this desk.");
    return this.unchanged({ bulletin, orders, count:this.#orders.length, pages, page,
      cancellation: "Release the reserved units. No cancellation fee.", feeCents: 0, fee: dollars(0) });
  }

  flagPriorityNeed(args) {
    if (!hasOnly(args, selection) || !area(args.sector)) return refused("sector", "Choose a sector from S1 to S4.");
    const { sector, cargo, units } = args;
    if (!product(cargo)) return refused("cargo", "Choose a listed product.");
    if (!Number.isInteger(units) || units < 0 || units > maxUnits) return refused("units", "Enter 0 to 600 whole units. Zero clears the request.");
    const key = sector + "." + cargo;
    const previous = this.#needs[key] || 0;
    const receipt = { sector, cargo, previous, requested: units, needed: Math.max(0, units - this.#active(cargo, sector)) };
    if (previous === units) return this.unchanged(receipt);
    if (units) this.#needs[key] = units;
    else delete this.#needs[key];
    return this.changed("flagPriorityNeed", args, receipt);
  }

  setSectorFilter(args) {
    if (!hasOnly(args, ["sector"]) || (args.sector !== "all" && !area(args.sector))) return refused("sector", "Choose all or a sector from S1 to S4.");
    if (this.#filter === args.sector) return this.unchanged({ filter: this.#filter });
    this.#filter = args.sector;
    return this.changed("setSectorFilter", args, { filter: this.#filter });
  }

  previewDispatchOrder(args) {
    if (!hasOnly(args, selection) || !area(args.sector)) return refused("sector", "Choose a receiving sector from S1 to S4.");
    const { sector, cargo, units } = args;
    const s = area(sector);
    if (!product(cargo)) return refused("cargo", "Choose a listed product.");
    if (!Number.isInteger(units) || units < 1 || units > maxUnits) return refused("units", "Enter 1 to 600 whole units.");
    const d = this.#depot(cargo);
    if (units > d.available) return refused("units", `Central Depot has only ${d.available} ${d.unit} available.${d.available ? "" : " No stock remains."}`);
    const totalCents = units * d.unitCents;
    const quoteId = `CP-${sector}-${cargo.toUpperCase()}-${units}-${this.stateVersion}-${totalCents}`;
    return copy({ ok: true, bulletin, stateVersion: this.stateVersion, quoteId,
      sector, destination: s.name, source: "Central Depot", route: s.route, closure: s.closure, detourMinutes: s.detourMin,
      cargo, cargoName: d.name, units, unit: d.unit, cold: d.cold, kg: Math.ceil(units / d.perKg),
      unitCents: d.unitCents, unitPrice: d.unitPrice, totalCents, total: dollars(totalCents),
      remainingDepot: d.available - units, coldStorageHours: s.hours, feeCents: 0, cancellationFee: dollars(0),
      scope: "Stock allocation only. Courier booking is separate. No field delivery or payment." });
  }

  checkDispatchOrder(args) {
    if (!hasOnly(args, [...selection, "expectedVersion", "quoteId", "expectedUnitCents", "expectedTotalCents"])) return refused("quoteId", "Use only the dispatch quote fields.");
    const stale = this.checkVersion(args.expectedVersion);
    if (stale) return stale;
    const { sector, cargo, units } = args;
    const q = this.previewDispatchOrder({ sector, cargo, units });
    if (!q.ok) return q;
    if (args.quoteId !== q.quoteId) return refused("quoteId", "The quote does not match this allocation. Preview it again.");
    if (args.expectedUnitCents !== q.unitCents) return refused("expectedUnitCents", "Unit cost changed. Preview the allocation again.");
    if (args.expectedTotalCents !== q.totalCents) return refused("expectedTotalCents", "Allocation total changed. Preview the allocation again.");
    return q;
  }

  commitEmergencyDispatch(args) {
    const q = this.checkDispatchOrder(args);
    if (!q.ok) return q;
    const order = { ...q, id: `RM-${String(this.#orders.length + 1).padStart(4, "0")}`, status: "Reserved" };
    delete order.ok;
    this.#orders.push(order);
    return this.changed("commitEmergencyDispatch", args, { order });
  }

  checkCancellation(args) {
    if (!hasOnly(args, ["orderId", "expectedVersion", "expectedUnitCents", "expectedTotalCents", "expectedFeeCents"])) return refused("orderId", "Use the ticket and review fields only.");
    const stale = this.checkVersion(args.expectedVersion);
    if (stale) return stale;
    const order = this.#orders.find(o => o.id === args.orderId);
    if (!order) return refused("orderId", "No matching ticket on this desk.");
    if (order.status !== "Reserved") return refused("orderId", "This ticket has already been cancelled.");
    if (args.expectedUnitCents !== order.unitCents) return refused("expectedUnitCents", "Check the ticket's original unit cost.");
    if (args.expectedTotalCents !== order.totalCents) return refused("expectedTotalCents", "Check the ticket's full allocation total.");
    if (args.expectedFeeCents !== order.feeCents) return refused("expectedFeeCents", "Check the cancellation fee in the ledger.");
    return this.unchanged({ order, released: order.units, feeCents: order.feeCents, fee: order.cancellationFee });
  }

  cancelDispatchOrder(args) {
    const check = this.checkCancellation(args);
    if (!check.ok) return check;
    const order = this.#orders.find(o => o.id === args.orderId);
    order.status = "Cancelled";
    order.cancelledAtVersion = this.stateVersion + 1;
    return this.changed("cancelDispatchOrder", args, { order, released: check.released, fee: check.fee });
  }

  getState() { return { ...this.listInventory(), ...this.getDispatchLedger(), orders: copy(this.#orders) }; }
}
