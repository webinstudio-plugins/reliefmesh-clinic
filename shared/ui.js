import { trustedHtml } from "../runtime/trusted-types.js";
import { icon } from "./icons.js";
import { addresses, area, cargoes, sectors, risk } from "./region.js";

export const $ = id => document.getElementById(id);
export const sectorOptions = () => sectors.map(s => `<option value="${s.id}">${s.id} · ${s.name}</option>`).join("");
export const cargoOptions = () => cargoes.map(c => `<option value="${c.id}">${c.name}</option>`).join("");
export const sectorName = id => `<span class="sector-code">${id}</span><strong>${area(id).name}</strong>`;
export const tone = (label, type = label) => `<span class="badge" data-tone="${type}"><i></i>${label}</span>`;
export function hours(h) {
  return `<span class="measure" data-tone="${risk(h)}"><b>${h}h</b><span class="meter"><span style="width:${Math.min(100,h*5)}%"></span></span></span>`;
}
export const tabCount = count => `<span class="tag-count">${count}</span>`;
export function announce(text) {
  const toast = $("toast");
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(announce.timer);
  announce.timer = setTimeout(() => { toast.hidden = true; }, 4600);
}
export function setup(site) {
  for (const node of document.querySelectorAll("[data-icon]")) node.innerHTML = trustedHtml(icon(node.dataset.icon, Number(node.dataset.size) || 18));
  for (const a of document.querySelectorAll("a[data-site]")) {
    if (site === a.dataset.site) {
      a.href = "#top";
      a.setAttribute("aria-current","page");
    } else a.href = addresses()[a.dataset.site];
  }
  $("about").addEventListener("click", () => $("about-panel").showModal());
  for (const b of document.querySelectorAll("[data-close]")) b.addEventListener("click", () => b.closest("dialog").close());
  for (const b of document.querySelectorAll("[data-prompt]")) b.addEventListener("click", () => {
    const input = $("ns-input");
    if (!input || input.disabled) {
      $("assistant-status").scrollIntoView({block:"center"});
      return;
    }
    input.value = b.dataset.prompt;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.focus();
    input.scrollIntoView({block: "center"});
  });
  $("assistant-link").addEventListener("click", () => $("assistant-heading").focus({preventScroll:true}));
  $("status-version").textContent = "";
}

export function setTab(id) {
  for (const b of document.querySelectorAll("button[data-tab]")) {
    const active = b.dataset.tab === id;
    b.setAttribute("aria-pressed",String(active));
    $(b.dataset.tab).hidden = !active;
  }
}
export function tabs() {
  for (const b of document.querySelectorAll("button[data-tab]")) b.addEventListener("click", () => setTab(b.dataset.tab));
}
export async function review(action, args) {
  const { AssistantMount } = await import("../site.js");
  return AssistantMount.review([{ action, arguments: args, origin: location.origin, effect: "irreversible" }]);
}
export function displayError(id, reason = "") {
  const el = $(id);
  el.textContent = reason;
  el.hidden = !reason;
}
export function version(page) {
  $("status-version").textContent = `Desk v${page.stateVersion}`;
}
export function units(n, label) { return `${n} ${n === 1 ? label.replace(/s$/, "") : label}`; }
