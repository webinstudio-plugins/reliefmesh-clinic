import { trustedHtml } from "../runtime/trusted-types.js";
import { Clinic } from "./clinic.js";
import { checksFor, readPartner } from "./partners.js";
import { session } from "../shared/store.js";
import { cargoes } from "../shared/region.js";
import { icon, medicine } from "../shared/icons.js";
import { BayMap } from "../shared/map.js";
import { $, announce, cargoOptions, displayError, hours, review, sectorName, sectorOptions, setTab, setup, tabs, tone, units, version } from "../shared/ui.js";

export class App {
  static page = session(new Clinic(), "clinic", ["flagPriorityNeed","setSectorFilter","commitEmergencyDispatch","cancelDispatchOrder"]);
}

const page = App.page;
let map, preview, generation = 0;
const keysFor = q => ({ sector:q.sector, cargo:q.cargo, units:q.units });
const costsFor = q => ({expectedUnitCents:q.unitCents, expectedTotalCents:q.totalCents});
export const dispatchArgs = q => ({
  ...keysFor(q), ...costsFor(q), quoteId:q.quoteId, expectedVersion:q.stateVersion
});
export const cancelArgs = (order, version) => ({
  orderId:order.id, ...costsFor(order), expectedFeeCents:order.feeCents, expectedVersion:version
});
function firstNeed() {
  const needs = page.checkClinicStatus().clinics.sort((a,b) => a.coldStorageHours - b.coldStorageHours).find(c => c.priorityNeeds.length);
  const item = needs?.priorityNeeds[0];
  return item ? {sector:needs.sector,cargo:item.id,units:item.needed} : {sector:"S1",cargo:"insulin",units:1};
}

function renderNeeds() {
  const needs = page.checkClinicStatus().clinics.sort((a,b) => a.coldStorageHours-b.coldStorageHours)
    .flatMap(c => c.priorityNeeds.map(item => ({c,item})));
  $("need-count").textContent = needs.length;
  $("needs").innerHTML = trustedHtml(needs.map(({c,item}) => `
    <div class="need-row">
      <button type="button" class="request" data-plan="${c.sector}" data-product="${item.id}" data-units="${item.needed}" aria-label="Plan dispatch of ${units(item.needed,item.unit)} of ${item.name} to ${c.sector}">
        <span class="product-art ${item.id}">${medicine(item.id)}</span>
        <span class="need-text"><strong>${item.name}</strong><span>${c.sector} · ${c.name}</span></span>
        <span class="quantity"><strong>${item.needed} <small>${item.unit}</small></strong>${tone(c.coldStorageHours+"h left",c.risk)}</span>
        <span class="row-arrow">${icon("right",16)}</span>
      </button>
      <button type="button" class="edit-priority" data-edit="${c.sector}" data-product="${item.id}" aria-label="Edit ${c.sector} ${item.name} need" title="Edit request">${icon("edit",14)}</button>
    </div>`).join("") || `<div class="empty"><h3>All priority needs covered</h3>Flag a new need to add it to this list.</div>`);
}

function renderTables() {
  const state = page.getState();
  $("sector-filter").value = state.filter;
  const clinics = state.clinics.filter(s => state.filter === "all" || state.filter === s.sector);
  $("inventory").innerHTML = trustedHtml(`<table aria-label="On-hand clinic stock"><thead><tr>
    <th>Clinic sector</th><th>Cold storage</th>${cargoes.map(c => `<th>${c.name}</th>`).join("")}<th>Status</th>
    </tr></thead><tbody>${clinics.map(c => `<tr>
      <td>${sectorName(c.sector)}</td><td class="time" data-label="Cold storage">${hours(c.coldStorageHours)}</td>
      ${c.stock.map(line => `<td data-label="${line.name}"><button class="stock-btn" type="button" data-edit="${c.sector}" data-product="${line.id}"
        aria-label="${c.sector} ${line.name}, ${line.onHand} ${line.unit}. Edit priority need" title="Edit priority need">
        ${line.onHand} <small>${line.unit}</small>${line.needed ? `<span class="needs-flag" title="${line.needed} more requested">${icon("flag",14)}</span>` : ""}
        ${line.inbound ? `<small class="inbound">+${line.inbound} reserved</small>` : ""}</button></td>`).join("")}
      <td class="row-action">${tone(c.risk)}</td>
    </tr>`).join("")}</tbody></table>`);
  $("active-count").textContent = state.orders.filter(o => o.status === "Reserved").length;
  $("orders").innerHTML = trustedHtml(state.orders.length ? `<table aria-label="Dispatch tickets"><thead><tr>
    <th>Ticket</th><th>Destination</th><th>Allocation</th><th>Value</th><th>Status</th><th>Action</th></tr></thead>
    <tbody>${state.orders.reverse().map(o => `<tr>
      <td><strong>${o.id}</strong><small class="block">Desk v${o.stateVersion+1}</small></td>
      <td data-label="Destination">${sectorName(o.sector)}</td>
      <td data-label="Allocation">${o.cargoName} · ${units(o.units,o.unit)}<small class="block">${o.unitPrice} per unit</small></td>
      <td data-label="Value">${o.total}</td>
      <td data-label="Status">${tone(o.status,o.status === "Reserved" ? "Stable" : "Stored")}</td>
      <td class="row-action">${o.status === "Reserved" ? `<button type="button" class="btn danger" data-cancel="${o.id}">Cancel ticket</button>` : `<small>${o.units} released</small>`}</td>
    </tr>`).join("")}</tbody></table>` : `<div class="empty"><h3>No dispatch tickets yet</h3>Reviewed stock allocations will appear here.<button type="button" class="btn" data-new>New dispatch</button></div>`);
  $("depot").innerHTML = trustedHtml(`<table aria-label="Central Depot"><thead><tr><th>Product</th><th>Storage</th><th>Unit price</th><th>Reserved</th><th>Available</th><th>Action</th></tr></thead><tbody>
    ${state.depot.map(d => `<tr>
      <td><strong>${d.name}</strong></td><td data-label="Storage">${d.cold}</td>
      <td data-label="Unit price">${d.unitPrice}<small class="block">${d.perKg} ${d.unit}/kg</small></td>
      <td data-label="Reserved">${units(d.reserved,d.unit)}</td><td data-label="Available">${units(d.available,d.unit)}</td>
      <td class="row-action"><button type="button" class="btn" data-plan="${state.filter === "all" ? "S1":state.filter}" data-product="${d.id}" data-units="1" ${d.available ? "" : "disabled"}>Dispatch</button></td>
    </tr>`).join("")}</tbody></table>`);
}

function render(method) {
  version(page);
  renderNeeds();
  renderTables();
  map?.update();
  displayError("action-error");
  if (method === "flagPriorityNeed") displayError("need-error");
  if (method === "setSectorFilter") setTab("inventory");
  if (method === "commitEmergencyDispatch" || method === "cancelDispatchOrder") {
    displayError("dispatch-error");
    setTab("orders");
  }
  if ($("dispatch-panel").open && method) updatePreview();
}

function readNeed() {
  const sector = $("need-sector").value, cargo = $("need-cargo").value;
  const line = page.listInventory({sector,cargo}).clinics[0].stock[0];
  $("need-units").value = line.requested || "";
  $("need-hint").textContent = `${units(line.onHand,line.unit)} on hand · ${line.inbound} reserved. Enter the total needed, including reserved units. Zero clears the request.`;
  $("clear-need").hidden = !line.requested;
  displayError("need-error");
}
function openNeed(sector, cargo = "insulin") {
  $("need-sector").value = sector || (page.getState().filter === "all" ? "S1" : page.getState().filter);
  $("need-cargo").value = cargo;
  readNeed();
  $("need-panel").showModal();
}
function saveNeed(clear) {
  const result = page.flagPriorityNeed({sector:$("need-sector").value, cargo:$("need-cargo").value,
    units: clear ? 0 : $("need-units").valueAsNumber});
  if (!result.ok) return displayError("need-error",result.reason);
  $("need-panel").close();
  announce(result.requested ? `Priority need saved · ${result.needed} outstanding` : "Priority need cleared");
}

function openDispatch(args = firstNeed()) {
  $("dispatch-sector").value = args.sector;
  $("dispatch-cargo").value = args.cargo;
  $("dispatch-units").value = args.units;
  updatePreview();
  $("dispatch-panel").showModal();
}
function updatePreview() {
  generation++;
  const q = page.previewDispatchOrder({sector:$("dispatch-sector").value, cargo:$("dispatch-cargo").value, units:$("dispatch-units").valueAsNumber});
  preview = q;
  displayError("dispatch-error",q.reason);
  $("dispatch-quote").hidden = !q.ok;
  $("partner-plan").hidden = !q.ok;
  $("peer-compare").hidden = true;
  $("review-dispatch").disabled = !q.ok;
  $("peer-cards").replaceChildren();
  if (!q.ok) return;
  $("dispatch-quote").innerHTML = trustedHtml(`<div><b>Central Depot</b><span>${units(q.units,q.unit)} × ${q.unitPrice} · ${q.kg} kg · ${q.cold}</span></div><strong>${q.total}</strong>`);
  const answers = {};
  const current = generation;
  for (const check of checksFor(q)) {
    const row = document.createElement("div");
    row.className = "peer-card";
    const freight = check.key === "freight";
    row.innerHTML = trustedHtml(`<div><strong>${icon(check.key,17)} ${check.label}</strong><small>${check.base}</small><span>Share ${freight ? q.cargoName + " · " + q.kg + " kg · " : ""}${q.sector}</span></div>
      <button type="button" class="btn check-peer">${freight ? "Allow quote" : "Allow route check"}</button><p hidden></p>`);
    const button = row.querySelector("button");
    const reply = row.querySelector("p");
    const initial = button.textContent;
    button.addEventListener("click", async () => {
      button.disabled = true;
      button.textContent = "Checking…";
      reply.hidden = true;
      try {
        const result = await readPartner(check);
        if (current !== generation) return;
        if (!result.ok) throw Error("Partner refused the check.");
        const answer = freight ? result : result.corridors[0];
        if (answer.corridor !== q.sector || result.bulletin?.id !== q.bulletin.id ||
            (freight && (answer.kg !== q.kg || answer.cargo !== q.cargo))) throw Error("Mismatched bulletin.");
        answers[check.key] = answer;
        reply.textContent = freight
          ? `${answer.vehicle} · ${answer.total} · ETA ${answer.eta} · ${answer.batteryReservePct}% battery left`
          : `${answer.passableRoute} · ${answer.floodClosure ? answer.floodClosure + ", +" + answer.detourMinutes + " min" : "Open"} · ${answer.coldStorageHours}h storage`;
        const link = document.createElement("a");
        const url = new URL(check.base);
        url.search = new URLSearchParams(freight ? check.args : {sector:q.sector});
        link.href = url.href;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = freight ? "Open quote ↗" : "View brief ↗";
        link.className = "btn";
        button.replaceWith(link);
        if (answers.grid && answers.freight) {
          const g = answers.grid, f = answers.freight;
          const valid = f.type === "Medical drone" ? g.flightsAllowed : g.passableRoute === f.route;
          const margin = Math.min(g.coldStorageHours*60 - f.etaMinutes, f.coldMarginMinutes);
          $("peer-compare").textContent = valid && margin > 0
            ? `${f.route} · ${margin} min cold margin at arrival. Courier fee is separate.`
            : "Route or reserve conflict. Review both sources before arranging transport.";
          $("peer-compare").hidden = false;
        }
      } catch {
        if (current !== generation) return;
        button.disabled = false;
        button.textContent = initial;
        reply.textContent = "Check unavailable. Open the partner site to verify this request.";
      }
      reply.hidden = false;
    });
    $("peer-cards").append(row);
  }
}

async function commit(e) {
  e.preventDefault();
  if (!preview.ok) return displayError("dispatch-error",preview.reason);
  const args = dispatchArgs(preview);
  try {
    if (!await review("commit_emergency_dispatch",args)) return;
    const result = page.commitEmergencyDispatch(args);
    if (!result.ok) return displayError("dispatch-error",result.reason);
    $("dispatch-panel").close();
    $("records").scrollIntoView({block:"nearest"});
    announce(`${result.order.id} · ${result.order.units} ${result.order.unit} reserved`);
  } catch (error) { displayError("dispatch-error", error.message); }
}
async function cancel(id) {
  const ledger = page.getDispatchLedger({orderId:id});
  const order = ledger.orders?.[0];
  if (!order) return displayError("action-error","Ticket unavailable.");
  const args = cancelArgs(order,ledger.stateVersion);
  try {
    if (!await review("cancel_dispatch_order",args)) return;
    const r = page.cancelDispatchOrder(args);
    if (!r.ok) return displayError("action-error",r.reason);
    announce(`${id} cancelled · ${r.released} ${order.unit} released`);
  } catch (error) { displayError("action-error",error.message); }
}

function start() {
  setup("clinic");
  tabs();
  $("sector-filter").innerHTML = trustedHtml('<option value="all">All sectors</option>' + sectorOptions());
  $("sector-filter").addEventListener("change", e => page.setSectorFilter({sector:e.target.value}));
  for (const key of ["need","dispatch"]) {
    $(key+"-sector").innerHTML = trustedHtml(sectorOptions());
    $(key+"-cargo").innerHTML = trustedHtml(cargoOptions());
  }
  map = new BayMap($("map"), "clinic", {
    layers: ["Cold storage","Priority needs"], hint:"Filter inventory", select: sector => {
      page.setSectorFilter({sector:page.getState().filter === sector ? "all" : sector});
      setTab("inventory");
    },
    view: layer => {
      const { filter, clinics } = page.checkClinicStatus();
      return { selected:filter === "all" ? null : filter,
        ...(layer === "Priority needs" && {
          info: s => {
            const n = clinics.find(c => c.sector === s.id).priorityNeeds.length;
            return {value: `${n} ${n === 1 ? "need" : "needs"}`, tone:n ? "Watch":"Stable"};
          },
          legend: `<span class="key-label">${icon("flag",16)} Restock requests</span><span data-tone="Stable"><i></i>Covered</span><span data-tone="Watch"><i></i>Open needs</span>`
        }) };
    }
  });
  $("add-need").addEventListener("click", () => openNeed());
  $("need-form").addEventListener("submit", e => {e.preventDefault();saveNeed(false);});
  $("need-sector").addEventListener("change", readNeed);
  $("need-cargo").addEventListener("change", readNeed);
  $("clear-need").addEventListener("click", () => saveNeed(true));
  $("new-dispatch").addEventListener("click", () => openDispatch());
  $("dispatch-form").addEventListener("input", updatePreview);
  $("dispatch-form").addEventListener("submit", commit);
  $("dispatch-panel").addEventListener("close", () => generation++);
  for (const id of ["needs","records"]) $(id).addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    const data = b.dataset;
    if (data.plan) openDispatch({sector:data.plan,cargo:data.product,units:Number(data.units)});
    if (data.edit) openNeed(data.edit,data.product);
    if (data.cancel) void cancel(data.cancel);
    if (b.hasAttribute("data-new")) openDispatch();
  });
  page.onChange(render);
  render();
}

if (typeof window !== "undefined") start();
