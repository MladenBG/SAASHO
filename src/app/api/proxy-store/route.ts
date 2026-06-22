import { NextRequest, NextResponse } from 'next/server';

function rewriteHtml(html: string): string {
  // 1. Rewrite relative links to HTML pages or directories to route through our proxy
  // Example: href="/order/step1.html" -> href="/api/proxy-store?path=order/step1.html"
  let modifiedHtml = html.replace(/(href|src)="\/([^"\/][^"]*)"/g, (match, attr, relPath) => {
    // If it's a page link (ends with .html, /, or doesn't have an extension), route it through the proxy
    if (
      relPath.endsWith('.html') || 
      relPath.endsWith('.php') || 
      relPath.endsWith('/') || 
      !relPath.includes('.')
    ) {
      return `${attr}="/api/proxy-store?path=${relPath}"`;
    }
    // Otherwise it's an asset (css, js, image, etc.), resolve it absolutely to the storefront
    return `${attr}="https://magics.duoservers.com/${relPath}"`;
  });

  // 2. Rewrite absolute links pointing to magics.duoservers.com to our proxy
  modifiedHtml = modifiedHtml.replace(/href="https:\/\/magics\.duoservers\.com\/([^"]*)"/g, (match, relPath) => {
    return `href="/api/proxy-store?path=${relPath}"`;
  });

  // 3. Rewrite form actions to submit through our proxy
  modifiedHtml = modifiedHtml.replace(/action="\/([^"]*)"/g, (match, relPath) => {
    return `action="/api/proxy-store?path=${relPath}"`;
  });
  modifiedHtml = modifiedHtml.replace(/action="https:\/\/magics\.duoservers\.com\/([^"]*)"/g, (match, relPath) => {
    return `action="/api/proxy-store?path=${relPath}"`;
  });

  return modifiedHtml;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const path = searchParams.get('path') || '';
  
  const targetUrl = new URL(`https://magics.duoservers.com/${path}`);
  searchParams.forEach((val, key) => {
    if (key !== 'path') {
      targetUrl.searchParams.append(key, val);
    }
  });

  try {
    const response = await fetch(targetUrl.toString(), {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5'
      }
    });

    const contentType = response.headers.get('content-type') || '';
    
    // Non-HTML files (like dynamic assets or files) get redirected to load directly
    if (!contentType.includes('text/html')) {
      return NextResponse.redirect(targetUrl.toString());
    }

    const html = await response.text();
    const modifiedHtml = rewriteHtml(html);

    return new NextResponse(modifiedHtml, {
      status: response.status,
      headers: {
        'Content-Type': 'text/html; charset=UTF-8',
      }
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const path = searchParams.get('path') || '';
  
  const targetUrl = new URL(`https://magics.duoservers.com/${path}`);
  searchParams.forEach((val, key) => {
    if (key !== 'path') {
      targetUrl.searchParams.append(key, val);
    }
  });

  try {
    // Forward the POST body
    const body = await req.text();
    
    const response = await fetch(targetUrl.toString(), {
      method: 'POST',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Content-Type': req.headers.get('content-type') || 'application/x-www-form-urlencoded',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8'
      },
      body
    });

    const html = await response.text();
    const modifiedHtml = rewriteHtml(html);

    return new NextResponse(modifiedHtml, {
      status: response.status,
      headers: {
        'Content-Type': 'text/html; charset=UTF-8',
      }
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
