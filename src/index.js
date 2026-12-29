const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);

function isLocalHost(hostname) {
  return LOCAL_HOSTS.has(hostname) || hostname.endsWith(".localhost");
}

function permanentRedirect(target) {
  return Response.redirect(target.toString(), 301);
}

function httpsUrl(url) {
  const next = new URL(url);
  next.protocol = "https:";
  return next;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const local = isLocalHost(url.hostname);
    const assetResponse = await env.ASSETS.fetch(request);

    let target = new URL(url);
    let shouldRedirect = false;

    if (!local && url.protocol === "http:") {
      target = httpsUrl(target);
      shouldRedirect = true;
    }

    if (assetResponse.status === 307) {
      const location = assetResponse.headers.get("Location");
      if (location) {
        target = new URL(location, url);
        if (!local) {
          target.protocol = "https:";
        }
        shouldRedirect = true;
      }
    }

    if (shouldRedirect) {
      return permanentRedirect(target);
    }

    return assetResponse;
  },
};
