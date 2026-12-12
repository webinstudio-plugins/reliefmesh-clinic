import { trustedHtml } from "../runtime/trusted-types.js";
import { icon } from "./icons.js";
import { area, risk, sectors } from "./region.js";

const positions = { S1:[218,130], S2:[624,121], S3:[195,285], S4:[592,296] };
const routes = {
  S1: "M428 211 357 202 330 99 243 127 218 130",
  S2: "M428 211 406 167 403 90 489 97 580 119 624 121",
  S3: "M428 211 357 202 265 250 202 276 195 285",
  S4: "M428 211 487 209 539 203 610 245 631 265 592 296"
};
const at = ([x,y]) => `left:${x / 9}%;top:${y / 4.2}%`;
const symbol = {clinic:"cross", freight:"pin", grid:"grid"};

// HTML buttons keep labels sharp and keyboard-accessible at every diagram size.
export class BayMap {
  zoom = 1;
  offset = [0,0];
  constructor(root, site, options) {
    this.root = root;
    this.site = site;
    this.options = options;
    this.layer = options.layers[0];
    const layers = options.layers.map(view => `<option>${view}</option>`).join("");
    root.innerHTML = trustedHtml(`
      <div class="map-view">
        <div class="terrain" aria-label="Sector locations">
          <div class="map-art"></div>
          <svg class="route-art" viewBox="0 0 900 420" preserveAspectRatio="none" aria-hidden="true"></svg>
          <span class="depot-pin" style="${at([428,211])}" title="Central Depot">${icon("box",16)}<span>Central Depot</span></span>
          ${sectors.map(s => `<button type="button" class="map-pin" data-sector="${s.id}" style="${at(positions[s.id])}">
            <span class="node">${icon(symbol[site],18)}</span>
            <span class="pin-tag"><b>${s.name}</b><span class="pin-value"></span></span>
          </button>`).join("")}
        </div>
        <label class="layer-switch">${icon("layers",17)}<select aria-label="Map layer">${layers}</select>${icon("down",14)}</label>
        <button type="button" class="expand-map map-square" aria-label="Expand map">${icon("expand",18)}</button>
        <div class="zoom-control"><button type="button" aria-label="Zoom in" data-zoom="1">${icon("plus")}</button><button type="button" aria-label="Zoom out" data-zoom="-1">${icon("minus")}</button></div>
        <button type="button" class="fit-map map-square" aria-label="Recenter map">${icon("target")}</button>
        <div class="compass" aria-hidden="true">N<svg viewBox="0 0 20 22" width="16" height="18"><path d="M10 1 19 21 10 16 1 21Z" fill="#2d4a49"/><path d="M10 1v15l9 5Z" fill="#fff"/></svg></div>
      </div>
      <div class="map-key"></div>`);
    this.terrain = root.querySelector(".terrain");
    this.viewport = root.querySelector(".map-view");
    root.querySelector("select").addEventListener("change", e => { this.layer = e.target.value; this.update(); });
    this.expandButton = root.querySelector(".expand-map");
    this.expandButton.addEventListener("click", () => this.expand());
    for (const pin of root.querySelectorAll(".map-pin")) {
      pin.addEventListener("click", () => {
        if (this.dragged) { this.dragged = false; return; }
        if (this.dialog?.open) this.dialog.close();
        this.options.select(pin.dataset.sector);
      });
      pin.addEventListener("focus", () => {
        if (pin.matches(":focus-visible") && this.zoom > 1) this.focusSector(pin.dataset.sector);
      });
    }
    root.querySelector(".fit-map").addEventListener("click", () => this.reset());
    for (const b of root.querySelectorAll("[data-zoom]")) {
      b.addEventListener("click", () => {
        this.zoom = Math.min(2.5, Math.max(1, this.zoom + Number(b.dataset.zoom) * 0.5));
        this.adjust();
      });
    }
    this.terrain.addEventListener("pointerdown", e => {
      this.dragged = false;
      if (this.zoom === 1 || e.button !== 0) return;
      this.drag = [e.clientX, e.clientY, ...this.offset];
    });
    this.terrain.addEventListener("pointermove", e => {
      if (!this.drag) return;
      const [x,y,ox,oy] = this.drag, dx = e.clientX - x, dy = e.clientY - y;
      if (Math.abs(dx) + Math.abs(dy) < 4 && !this.dragged) return;
      this.dragged = true;
      this.terrain.setPointerCapture(e.pointerId);
      this.offset = [ox + dx, oy + dy];
      this.adjust();
    });
    for (const type of ["pointerup","pointercancel","pointerleave"]) {
      this.terrain.addEventListener(type, () => { this.drag = null; });
    }
    this.update();
    this.adjust();
  }

  expand() {
    if (this.dialog?.open) { this.dialog.close(); return; }
    const slot = this.root.parentElement;
    const next = this.root.nextSibling;
    const dialog = document.createElement("dialog");
    dialog.className = "map-dialog";
    dialog.setAttribute("aria-label", "Meridian Bay sector map");
    document.body.append(dialog);
    this.dialog = dialog;
    dialog.append(this.root);
    this.expandButton.innerHTML = trustedHtml(icon("fit"));
    this.expandButton.setAttribute("aria-label", "Close expanded map");
    dialog.addEventListener("close", () => {
      slot.insertBefore(this.root, next);
      this.expandButton.innerHTML = trustedHtml(icon("expand"));
      this.expandButton.setAttribute("aria-label", "Expand map");
      dialog.remove();
      this.reset();
      if (!document.querySelector("dialog[open]")) this.expandButton.focus({preventScroll:true});
    }, { once:true });
    dialog.showModal();
    this.expandButton.focus();
    this.reset();
  }

  focusSector(id) {
    const [x,y] = positions[id];
    this.offset = [(0.5 - x/900) * this.viewport.clientWidth * this.zoom, (0.5 - y/420) * this.viewport.clientHeight * this.zoom];
    this.adjust();
  }

  reset() { this.zoom = 1; this.offset = [0,0]; this.adjust(); }

  adjust() {
    const [w, h] = [this.viewport.clientWidth, this.viewport.clientHeight];
    this.offset = this.offset.map((delta, i) => {
      const limit = (i ? h : w) * (this.zoom-1)/2;
      return Math.min(limit, Math.max(-limit, delta));
    });
    this.terrain.style.setProperty("--scale", this.zoom);
    this.terrain.style.transform = `translate(${this.offset[0]}px,${this.offset[1]}px) scale(${this.zoom})`;
    this.terrain.classList.toggle("can-pan", this.zoom > 1);
    this.root.querySelector("[data-zoom='-1']").disabled = this.zoom === 1;
    this.root.querySelector("[data-zoom='1']").disabled = this.zoom === 2.5;
  }

  update() {
    const view = this.options.view(this.layer);
    const selected = view.selected;
    const overlay = this.root.querySelector(".route-art");
    const lines = (view.lines || []).map(id => {
      const route = view.air ? `M428 211 L${positions[id].join(" ")}` : routes[id];
      return `<path d="${route}" class="route-edge"/><path d="${route}" class="route-line ${view.air ? "air" : ""}"/>`;
    });
    if (view.closures) {
      for (const [x,y] of [[482,210],[308,231]]) {
        lines.push(`<g transform="translate(${x} ${y})" stroke-linecap="round"><path d="M-20 0h40" stroke="#df6347" stroke-width="5" stroke-dasharray="5 4"/><circle r="10" stroke="#fff" stroke-width="2" fill="#c84032"/><path d="M-4-4l8 8m-8 0 8-8" stroke="white" stroke-width="2"/></g>`);
      }
    }
    overlay.innerHTML = trustedHtml(lines.join(""));
    for (const pin of this.root.querySelectorAll(".map-pin")) {
      const s = area(pin.dataset.sector);
      const info = view.info?.(s) || { value: s.hours + "h", tone: risk(s.hours) };
      pin.setAttribute("aria-label", `${s.id} ${s.name}, ${info.value}, ${info.tone}. ${this.options.hint}`);
      pin.dataset.tone = info.tone;
      pin.classList.toggle("picked", selected === s.id);
      pin.classList.toggle("secondary", !!selected && selected !== s.id);
      pin.querySelector(".pin-value").textContent = info.value;
    }
    this.root.querySelector(".map-key").innerHTML = trustedHtml(view.legend || coldLegend);
  }
}
export const coldLegend = `<span class="key-label">${icon("thermo",17)} Cold storage</span>
  <span data-tone="Stable"><i></i>Stable <small>10h+</small></span>
  <span data-tone="Watch"><i></i>Watch <small>5–9h</small></span>
  <span data-tone="Critical"><i></i>Critical <small>≤4h</small></span>`;
export const roadLegend = `<span class="key-label">${icon("route",17)} Corridors</span><span data-tone="Stable"><i></i>Open</span><span data-tone="Watch"><i></i>Detour</span><span data-tone="Critical"><i></i>Closure</span>`;
