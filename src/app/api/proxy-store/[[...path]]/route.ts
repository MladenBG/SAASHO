import { NextRequest, NextResponse } from 'next/server';

function rewriteHtml(html: string): string {
  // 1. Rewrite relative links to HTML pages, directories, styles, scripts, and assets to route through our proxy-store path
  // Example: href="/order/step1.html" -> href="/api/proxy-store/order/step1.html"
  // Example: src="/template2/img/logo.jpg" -> src="/api/proxy-store/template2/img/logo.jpg"
  let modifiedHtml = html.replace(/(href|src|data-src)="\/([^"\/][^"]*)"/g, (match, attr, relPath) => {
    return `${attr}="/api/proxy-store/${relPath}"`;
  });

  // 2. Rewrite root links href="/" to our proxy-store root to prevent loading our parent landing page inside the iframe
  modifiedHtml = modifiedHtml.replace(/href="\/"/g, 'href="/api/proxy-store/"');

  // 3. Rewrite srcset and data-srcset attributes (handles single and multiple comma-separated URLs)
  const rewriteSrcset = (match: string, srcsetValue: string, attr: string) => {
    const rewritten = srcsetValue
      .split(',')
      .map((part) => {
        const trimmed = part.trim();
        if (trimmed.startsWith('/')) {
          return `/api/proxy-store${trimmed}`;
        }
        return trimmed;
      })
      .join(', ');
    return `${attr}="${rewritten}"`;
  };
  modifiedHtml = modifiedHtml.replace(/(srcset|data-srcset)="([^"]+)"/g, (match, attr, value) => rewriteSrcset(match, value, attr));

  // 4. Rewrite url('/...') or url("/...") or url(/...) in stylesheets/inline styles to route through our proxy-store path
  modifiedHtml = modifiedHtml.replace(/url\((['"]?)\/([^'"\)]+)\1\)/g, (match, quote, relPath) => {
    return `url(${quote}/api/proxy-store/${relPath}${quote})`;
  });

  // 5. Rewrite absolute links pointing to store246106.duoservers.com (with or without trailing slash) to our proxy-store path
  modifiedHtml = modifiedHtml.replace(/href="https:\/\/store246106\.duoservers\.com\/?([^"]*)"/g, (match, relPath) => {
    return `href="/api/proxy-store/${relPath}"`;
  });

  // 6. Rewrite form actions to submit through our proxy-store path
  modifiedHtml = modifiedHtml.replace(/action="\/([^"]*)"/g, (match, relPath) => {
    return `action="/api/proxy-store/${relPath}"`;
  });
  modifiedHtml = modifiedHtml.replace(/action="https:\/\/store246106\.duoservers\.com\/?([^"]*)"/g, (match, relPath) => {
    return `action="/api/proxy-store/${relPath}"`;
  });

  // 7. Prevent browser autofill/autocomplete in proxy inputs (due to same-origin localhost credentials)
  modifiedHtml = modifiedHtml.replace(/<input\s+([^>]*type=["'](?:text|email|password|username)["'][^>]*)>/gi, (match, attributes) => {
    if (/autocomplete=/i.test(attributes)) {
      return `<input ${attributes.replace(/autocomplete=["'][^"']*["']/gi, 'autocomplete="new-password"')}>`;
    }
    return `<input ${attributes} autocomplete="new-password">`;
  });

  modifiedHtml = modifiedHtml.replace(/<form\s+([^>]*)>/gi, (match, attributes) => {
    if (/autocomplete=/i.test(attributes)) {
      return `<form ${attributes.replace(/autocomplete=["'][^"']*["']/gi, 'autocomplete="off"')}>`;
    }
    return `<form ${attributes} autocomplete="off">`;
  });

  return modifiedHtml;
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ path?: string[] }> }
) {
  const { path: pathSegments } = await context.params;
  let path = pathSegments ? pathSegments.join('/') : '';
  if (path && /^[a-z]{2}$/.test(path)) {
    path += '/';
  }
  
  // Reconstruct the target URL
  const targetUrl = new URL(`https://store246106.duoservers.com/${path}`);
  
  // Append any incoming query parameters
  const { searchParams } = new URL(req.url);
  searchParams.forEach((val, key) => {
    targetUrl.searchParams.append(key, val);
  });

  // Construct and forward request headers
  const forwardHeaders = new Headers();
  forwardHeaders.set('User-Agent', req.headers.get('user-agent') || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
  forwardHeaders.set('Accept-Language', req.headers.get('accept-language') || 'en-US,en;q=0.5');
  
  // Forward range headers for video/audio seekability
  const range = req.headers.get('range');
  if (range) {
    forwardHeaders.set('Range', range);
  }
  const ifRange = req.headers.get('if-range');
  if (ifRange) {
    forwardHeaders.set('If-Range', ifRange);
  }

  try {
    const response = await fetch(targetUrl.toString(), {
      headers: forwardHeaders
    });

    const contentType = response.headers.get('content-type') || '';
    
    // If it's an HTML file, process and rewrite it
    if (contentType.includes('text/html')) {
      const html = await response.text();
      const modifiedHtml = rewriteHtml(html);
      return new NextResponse(modifiedHtml, {
        status: response.status,
        headers: {
          'Content-Type': 'text/html; charset=UTF-8',
        }
      });
    }

    // For all other files (images, fonts, stylesheets, scripts, PDFs, videos)
    const responseHeaders = new Headers();
    const headersToCopy = [
      'content-type',
      'content-length',
      'content-range',
      'accept-ranges',
      'cache-control',
      'etag',
      'last-modified'
    ];
    headersToCopy.forEach(headerName => {
      const val = response.headers.get(headerName);
      if (val) {
        responseHeaders.set(headerName, val);
      }
    });
    responseHeaders.set('Access-Control-Allow-Origin', '*');

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ path?: string[] }> }
) {
  const { path: pathSegments } = await context.params;
  let path = pathSegments ? pathSegments.join('/') : '';
  if (path && /^[a-z]{2}$/.test(path)) {
    path += '/';
  }
  
  const targetUrl = new URL(`https://store246106.duoservers.com/${path}`);
  const { searchParams } = new URL(req.url);
  searchParams.forEach((val, key) => {
    targetUrl.searchParams.append(key, val);
  });

  const forwardHeaders = new Headers();
  forwardHeaders.set('User-Agent', req.headers.get('user-agent') || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
  forwardHeaders.set('Content-Type', req.headers.get('content-type') || 'application/x-www-form-urlencoded');

  try {
    const body = await req.text();
    
    const response = await fetch(targetUrl.toString(), {
      method: 'POST',
      headers: forwardHeaders,
      body
    });

    const contentType = response.headers.get('content-type') || '';
    
    if (contentType.includes('text/html')) {
      const html = await response.text();
      const modifiedHtml = rewriteHtml(html);
      return new NextResponse(modifiedHtml, {
        status: response.status,
        headers: {
          'Content-Type': 'text/html; charset=UTF-8',
        }
      });
    }

    const responseHeaders = new Headers();
    const headersToCopy = [
      'content-type',
      'content-length',
      'content-range',
      'accept-ranges',
      'cache-control',
      'etag',
      'last-modified'
    ];
    headersToCopy.forEach(headerName => {
      const val = response.headers.get(headerName);
      if (val) {
        responseHeaders.set(headerName, val);
      }
    });
    responseHeaders.set('Access-Control-Allow-Origin', '*');

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
