// MIT. Reusable with the accompanying agentify-website runtime.
// Install once on a mounted engine. Supply exact absolute network URLs under
// trusted project paths. The partner labels still come from the compiled HOCON.
//
// The reference runner prompts for cross-origin calls. Two projects on one host
// share an origin. For those calls defer the normal resolver until invoke has the
// request text, so no manifest, graph or frame is fetched before a decision.
import { parseExternalAgent } from "../runtime/kernel.js";
import { releaseRemoteBudget, requiresThirdPartyApproval } from "../runtime/runner.js";

export function installProjectConsent(engine, networkUrls) {
  const { base, network } = engine.top;
  const projects = new Set(networkUrls);
  const resolve = engine.resolveRemote.bind(engine);

  engine.resolveRemote = async (url, chain, parentSpan, sourceManifest, sourceBase = base) => {
    const original = () => resolve(url, chain, parentSpan, sourceManifest, sourceBase);
    // Leave other callers and the runner's existing consent path intact.
    if (sourceBase !== base || requiresThirdPartyApproval(url, base)) return original();
    const label = network.linkLabels?.[url];
    if (!projects.has(url) || !label) throw Error("Unlisted same-origin partner.");
    const host = new URL(url).host;
    const parsed = parseExternalAgent(url, base);
    const budgetKey = parsed.origin + "::" + parsed.agentName;
    return {
      async invoke(request, options) {
        const requestText = request.user_message.text;
        const info = { kind: "network", peerLabel:label, peerOrigin:host, requestText,
          est: { totalTokens:Math.round((requestText.length + 300) / 4) * 2, costText:null } };
        let answer = "decline";
        try {
          if (typeof engine.onConsent === "function") answer = await engine.requestConsent(info,options.composition);
        } finally {
          // The runner charged the budget before resolving. Give the slot back
          // on either a refusal or a failed consent UI, as on its usual path.
          if (answer !== "allow") releaseRemoteBudget(options.composition,budgetKey);
        }
        if (answer !== "allow") {
          engine.trace.note("consent", { parent:options.parentSpan, peerOrigin:host, decision:"declined" });
          return { text:`The user declined to contact ${host}. Proceed without it.` };
        }
        // Retain the real per-hop policy, bridge transport and composition limits.
        const session = await original();
        return session.invoke(request,options);
      }
    };
  };
}
