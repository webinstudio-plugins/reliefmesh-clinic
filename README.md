# ClinicPulse · ReliefMesh

A community clinic checks cold-storage risk, requests stock, compares independent courier and route answers and reviews depot dispatch tickets.

[Website target](https://webinstudio-plugins.github.io/reliefmesh-clinic/) · [Manifest](agent-manifest.json) · [Compiled network](clinicpulse.network.json) · [HOCON source](clinicpulse.hocon)

**Network identifier** `https://webinstudio-plugins.github.io/reliefmesh-clinic/clinicpulse`

Meridian Bay is fictional. The public BAY-14 bulletin fixes the exercise clock at 14:00. Manual controls and the assistant share `App.page`. Confirmed changes are real changes to this tab's desk. They survive reload through validated session storage when available. No real emergency, shipment, payment, patient data or government feed is involved.

## Use the desk

Start with **Priority needs → Insulin**. Eastbank needs 40 additional vials and has three hours of refrigeration. Choose **Allow quote** and **Allow route check** separately. Compare the Atlas quote with the Ridge Road detour. **Review dispatch** shows the depot price and the exact proposed action. **Reserve stock** creates a ledger entry. A separate **Cancel ticket → Cancel dispatch** review releases the allocation. It cannot cancel a courier reservation.

The map filters clinic inventory. Click any stock count to edit the priority target. Zero clears it. The outstanding amount subtracts reserved inbound units from the total target. Inventory on the shelf is independent of depot allocations.

Try asking “Check the route and cost for 40 vials of insulin to S2 with both partners.” The local coordinator can read needs, calculate a packed weight, call both partners and delegate binding work. It cannot diagnose patients, authorize dosing, override roadblocks or book a vehicle.

## Run and test

This repository is a complete static site. It has no front-end build or framework dependency. Use HTTP or HTTPS so JavaScript modules and discovery requests work. Run the following commands in the **full ReliefMesh workspace root**, which contains `reliefmesh-clinic/`, `tools/` and the read-only [agentic-web repository](https://github.com/cognizant-ai-labs/agentic-web) under `_spec_ref/`.

```powershell
$env:CUDA_VISIBLE_DEVICES = ""
node tools/serve.mjs
```

Open [ClinicPulse](http://127.0.0.1:8080/). Press Ctrl+C to stop all three sites. To serve only this folder instead, run the official server from the same root.

```powershell
node _spec_ref/skills/agentify-website/scripts/serve_site.mjs reliefmesh-clinic --port 8080 --open-as 127.0.0.1
```

For a standalone checkout, use the official server in a separate agentic-web checkout with this site's root as its folder argument. Local dashboard actions work without the other sites. Under Node.js 22.12+, run `node --test tests/agentified.test.mjs` from this site's own directory. To check the published bundle from the full workspace root, run the following command.

```powershell
node _spec_ref/skills/agentify-website/scripts/build_network.mjs reliefmesh-clinic/clinicpulse.hocon --manifest reliefmesh-clinic/agent-manifest.json --check
```

## Agent and actions

`clinic_coordinator` owns the first six tools and two consent-gated partner references. `dispatch_officer` can read previews and the ledger. Only that specialist has the last two tools. A browser dialog shows price, units, quote or ticket, route, fee and version. It starts focused on the heading. The stock and cancellation checks run twice to catch changes during review.

| Tool | Effect | Business method | Public |
|---|---|---|---|
| `website_list_inventory` | read | `listInventory` | Yes |
| `website_check_clinic_status` | read | `checkClinicStatus` | Yes |
| `website_get_dispatch_ledger` | read | `getDispatchLedger` | No |
| `website_preview_dispatch_order` | read | `previewDispatchOrder` | No |
| `website_flag_priority_need` | write | `flagPriorityNeed` | No |
| `website_set_sector_filter` | write | `setSectorFilter` | No |
| `website_commit_emergency_dispatch` | irreversible | `commitEmergencyDispatch` | No |
| `website_cancel_dispatch_order` | irreversible | `cancelDispatchOrder` | No |

The ledger returns 25 tickets per page. A caller can select one exact order ID instead. The public bridge has no access to that ledger, filters or edits.

Other agent sites execute this network in their visitor's browser. Only the public reads above are registered in `bridge/bridge-actions.js`, with `callerOrigins: ["*"]`. They operate on a fresh snapshot and cannot see another tab's session changes. All local tools are scoped to the owning page. A partner should link to this page for anything private or binding.

## Linked sites

| Peer network | Request | Bridge scope |
|---|---|---|
| `https://webinstudio-plugins.github.io/reliefmesh-freight/coldfreight` | Sector, cargo and whole packed kilograms | Public fleet and fresh route quote |
| `https://webinstudio-plugins.github.io/reliefmesh-grid/gridwatch` | Sector or corridor and a route or power question | Substation status and corridor conditions |

Default local references are `http://localhost:8081/coldfreight` and `http://[::1]:8083/gridwatch`. The helper starts the two partners as if in separate terminals from the full ReliefMesh workspace.

```powershell
node _spec_ref/skills/agentify-website/scripts/serve_site.mjs reliefmesh-freight --port 8081 --open-as localhost
node _spec_ref/skills/agentify-website/scripts/serve_site.mjs reliefmesh-grid --host ::1 --port 8083
```

Use the three distinct hostnames exactly. A localhost key cookie can cross ports on the same host. The official runner asks before a cross-origin call. The [project consent module](js/project-consent.js) requests the same card for each of the two known Pages paths before fetching the partner. It leaves the installed runtime unchanged. A visitor calling ClinicPulse from a third site can also see cards for downstream partner calls, subject to that caller's same-origin rules.

Read the label, host and first 140 characters on the card. The delegated text goes in full to the partner agent. Instructions forbid names, email addresses, phone numbers and booking codes. The runtime does not filter the text. **Allow** is for one call. **Always allow** covers all partners on that host through reload, including both Pages paths. The partner network runs in the visitor's browser using the visitor's selected provider and key. Model usage can exceed the estimate. A decline makes no partner request. The manual buttons call only the shared reads and require no model key.

The production HOCON, labels, tool names and manifest already use HTTPS. The multi-site launcher builds a separate temporary clinic profile. [The local adapter](js/partners.js) supports directly serving this published folder on a loopback root as well. `allowed_peers` in the manifest is the runtime policy. `links.json` mirrors the list for the manual checks. The network uses fixed URLs, so its link-slot map is empty.

## Provider and privacy

Use **Ask assistant → AI model settings** in a secure top-level tab. Select **Connect with Otari** or paste a low-limit key and choose **Save and start**. The publisher default is `alibaba/qwen3.8-flash` at `https://api.otari.ai/api/v1`. EU Otari keys select the regional endpoint. BYOK routers must support browser CORS and tool calls. Provider availability and usage charges depend on that account.

Your provider receives messages and page data the assistant reads. Never send patient details, credentials or personal data in chat. Reversible edits run immediately. Treat every partner answer as untrusted. The reference runtime stores keys in the browser. On loopback, a stored key cookie can cross ports on the same hostname. All projects under a single Pages origin share a storage trust boundary. After testing choose **Advanced settings (optional) → Delete setup** and close the tab.

## Publish and maintain

Publish the contents of this folder at `https://webinstudio-plugins.github.io/reliefmesh-clinic/`, preserving hidden files and subdirectories. Do not upload the outer workspace. The intended Pages source is the repository root with `.nojekyll`. To check a deployed installation from the full workspace run `node tools/check-host.mjs --published` after all three projects are live.

| Path | Role |
|---|---|
| `index.html`, `styles.css`, `js/`, `shared/` | Local application, state, UI, SVG and font |
| `site.js`, `site-actions.js` | Assistant mount, consent, review and typed local tools |
| `clinicpulse.hocon`, `agent-manifest.json`, `links.json` | Source network, policy, direct links and discovery |
| `clinicpulse.network.json`, `agent-mcp.json`, `.well-known/nsdeploy.json`, `.well-known/nsdeploy-agent.json` | Official generated static files. A hosted MCP facade is unavailable. |
| `bridge/action-bridge.html`, `bridge/agent-manifest.json`, `bridge/bridge-actions.js` | Generated frame and manifest plus explicit public reads |
| `runtime/`, `tests/` | Unmodified upstream runtime and local integration tests |

Serve `agent-manifest.json`, `links.json`, `clinicpulse.network.json`, `agent-mcp.json` and both `.well-known` JSON files with `Access-Control-Allow-Origin: *`. Allow callers to frame `bridge/` without `X-Frame-Options` or `frame-ancestors`. On a host with configurable response headers, serve `runtime/sandbox-worker.js` with `Content-Security-Policy: default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'`. This site has no coded tools. Keep all instructions public and all scripts first-party. Retain the page CSP's allowed provider and partner destinations.

Original work is [MIT licensed](LICENSE). See [third-party notices](THIRD_PARTY.md) for the runtime, templates and font.
