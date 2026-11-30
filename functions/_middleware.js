const legacyPaths = new Map([
  ['/_files/ugd/4492ca_0157cde771824ebe89f33471177ab868.pdf', '/pricing'],
  ['/pages-sitemap.xml', '/sitemap.xml'],
]);

export async function onRequest({request, next}) {
  const url = new URL(request.url);
  const replacement = legacyPaths.get(url.pathname);
  if (replacement) url.pathname = replacement;

  if (url.hostname === 'invisionhairdesign.com' || replacement) {
    url.protocol = 'https:';
    url.hostname = 'www.invisionhairdesign.com';
    return Response.redirect(url.href, 301);
  }

  const response = await next();
  if (request.method !== 'GET' || !response.ok) return response;

  const isAsset = url.pathname.startsWith('/Assets/');
  const isCode = /^\/[^/]+\.(css|js)$/.test(url.pathname);
  if (!isAsset && !isCode) return response;

  const headers = new Headers(response.headers);
  headers.set('Cache-Control', `public, max-age=${isAsset ? 604800 : 3600}`);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
