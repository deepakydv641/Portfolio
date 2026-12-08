/**
 * Deepak Yadav Portfolio — Cloudflare Worker
 * Uses only Web APIs (no Node.js required).
 * Static assets (index.html, style.css, script.js) are served
 * via the ASSETS binding defined in wrangler.toml.
 */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Serve index.html for root and clean URLs
    if (url.pathname === "/" || url.pathname === "") {
      const newRequest = new Request(new URL("/index.html", request.url), request);
      return env.ASSETS.fetch(newRequest);
    }

    // Serve all other static assets (CSS, JS, images, etc.)
    const response = await env.ASSETS.fetch(request);

    // Return 404 page if asset not found
    if (response.status === 404) {
      const notFound = await env.ASSETS.fetch(new URL("/index.html", request.url));
      return new Response(notFound.body, {
        status: 404,
        headers: notFound.headers,
      });
    }

    return response;
  },
};
