import { live, loopback, addresses, networkNames, siteNames } from "../shared/region.js";

const peers = ["freight", "grid"];
const networkURL = (urls, key) => urls[key] + networkNames[key];
const peerOrigins = urls => [...new Set(peers.map(key => new URL(urls[key]).origin))];

// The deployed HOCON is canonical. The CLI can build a separate loopback copy.
// Direct serve_site.mjs use gets the same two literal substitutions, in memory
// only. An absent publisher grant never becomes a local grant.
export function localize(text) {
  for (const key of peers) {
    text = text.replaceAll(networkURL(live, key), networkURL(loopback, key))
      .replaceAll("reliefmesh_" + key + "_" + networkNames[key], networkNames[key]);
  }
  return text;
}
export function localPolicy(policy) {
  if (policy.allowed_peers?.includes(new URL(live.freight).origin)) {
    return { ...policy, allowed_peers: peerOrigins(loopback) };
  }
  return policy;
}

export async function configurePartners(engine) {
  const urls = addresses(engine.top.base);
  const top = engine.top;
  if (urls === loopback && top.network.linkLabels?.[networkURL(live, "freight")]) {
    const { AgentNetwork, validateNetwork } = await import("../runtime/kernel.js");
    const network = new AgentNetwork(JSON.parse(localize(JSON.stringify(top.network.config))), top.network.name);
    const validation = validateNetwork(network);
    if (validation.errors.length || validation.warnings?.length) throw Error("Invalid loopback profile.");
    top.network = network;
    top.manifest = localPolicy(top.manifest);
  }
  const { installProjectConsent } = await import("./project-consent.js");
  installProjectConsent(engine, peers.map(key => networkURL(urls,key)));
}

// A keyless operator may explicitly request the same public bridge reads. This
// path never calls an LLM or grants a partner a new permission.
export function checksFor(quote) {
  const urls = addresses();
  return peers.map(key => ({
    key, label: siteNames[key], base: urls[key], network: networkNames[key],
    name: key === "grid" ? "check_corridor_hazards" : "quote_coldchain_route",
    args: key === "grid" ? { corridor: quote.sector } : { corridor: quote.sector, cargo: quote.cargo, kg: quote.kg }
  }));
}

export async function readPartner(check) {
  const urls = addresses();
  const { key, base, network, name, args } = check;
  if (!peers.includes(key) || base !== urls[key] || network !== networkNames[key]
    || name !== (key === "freight" ? "quote_coldchain_route" : "check_corridor_hazards")) {
    throw Error("Unexpected partner or read.");
  }
  const get = async url => {
    const response = await fetch(url, { redirect: "error", credentials: "omit", signal: AbortSignal.timeout(7000) });
    if (!response.ok) throw Error("Publisher unavailable.");
    return response.json();
  };
  const [policy, links] = await Promise.all(["agent-manifest.json", "links.json"].map(file => get(new URL("../" + file, import.meta.url))));
  const active = urls === loopback ? localPolicy : obj => obj;
  if (policy.peer_policy.mode !== "closed" || ![policy, links].every(doc => active(doc).allowed_peers.includes(new URL(base).origin))) {
    throw Error("This publisher does not permit the destination.");
  }
  const manifest = await get(base + "agent-manifest.json");
  if (!manifest.networks.some(n => n.name === network) || !manifest.actions?.agentTools.includes(name)
    || manifest.actions.bridge !== "./bridge/action-bridge.html") throw Error("Unexpected partner manifest.");
  const { ActionBridgeClient } = await import("../runtime/action-transport.js");
  const { validateData } = await import("../runtime/actions.js");
  const client = new ActionBridgeClient(new URL(manifest.actions.bridge, base).href, manifest.brand);
  try {
    await client.connect();
    const read = (await client.request("catalog")).find(item => item.name === name && item.effect === "read" && item.availability === "bridge");
    if (!read) throw Error("Partner does not share this read.");
    validateData(read.inputSchema, args);
    return await client.request("execute", { name, args, requestId: crypto.randomUUID() });
  } finally {
    client.dispose();
  }
}
