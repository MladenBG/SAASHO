import { NextResponse } from 'next/server';
import { checkDomainAvailability, registerDomain } from '@/lib/api/porkbun';
import { query } from '@/lib/db';
import dns from 'dns';

// Helper to check if domain is registered using DNS lookups (extremely fast, zero rate limit)
async function isDomainTakenDns(domain: string): Promise<boolean> {
  return new Promise((resolve) => {
    let resolved = false;
    let pending = 2;

    const done = (taken: boolean) => {
      if (resolved) return;
      if (taken) {
        resolved = true;
        resolve(true);
      } else {
        pending--;
        if (pending === 0) {
          resolved = true;
          resolve(false);
        }
      }
    };

    // Check NS in parallel
    dns.resolveNs(domain, (err, addresses) => {
      done(!err && !!addresses && addresses.length > 0);
    });

    // Check SOA in parallel
    dns.resolveSoa(domain, (err) => {
      done(!err);
    });
  });
}

// Timeout wrapper to ensure response is extremely snappy even if DNS queries timeout
async function isDomainTakenDnsWithTimeout(domain: string, timeoutMs: number = 800): Promise<boolean> {
  return Promise.race([
    isDomainTakenDns(domain),
    new Promise<boolean>((resolve) => setTimeout(() => resolve(false), timeoutMs))
  ]);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const domain = searchParams.get('domain');

  if (!domain) {
    try {
      // Create table if it doesn't exist yet
      await query(`
        CREATE TABLE IF NOT EXISTS domain_purchases (
          id SERIAL PRIMARY KEY,
          user_id INTEGER,
          domain_name VARCHAR(255) NOT NULL,
          cost DECIMAL(10, 2),
          purchase_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          expires_at TIMESTAMP,
          status VARCHAR(50) DEFAULT 'active'
        )
      `);
      // Ensure status column exists (migration for existing DB schemas)
      await query(`ALTER TABLE domain_purchases ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'active'`);

      const dbRes = await query('SELECT * FROM domain_purchases ORDER BY id DESC');

      // Create table if it doesn't exist yet for ssl
      await query(`
        CREATE TABLE IF NOT EXISTS ssl_purchases (
          id SERIAL PRIMARY KEY,
          domain_name VARCHAR(255) NOT NULL,
          order_id VARCHAR(100),
          product_id INT,
          csr_code TEXT,
          private_key TEXT,
          dcv_method VARCHAR(50),
          status VARCHAR(50) DEFAULT 'pending',
          certificate_crt TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
      const sslRes = await query('SELECT domain_name, status FROM ssl_purchases');
      const sslMap = new Map(sslRes.rows.map(row => [row.domain_name, row.status]));

      const domains = dbRes.rows.map(row => {
        const domainSSLStatus = sslMap.get(row.domain_name);
        
        let mappedSSLStatus = 'active';
        if (domainSSLStatus === 'pending_manual') {
          mappedSSLStatus = 'pending_manual';
        } else if (domainSSLStatus === 'pending') {
          mappedSSLStatus = 'pending_api';
        } else if (row.status === 'pending_manual') {
          mappedSSLStatus = 'pending_domain';
        }

        return {
          id: row.id,
          domain_name: row.domain_name,
          ssl_status: mappedSSLStatus,
          ssl_expiry: row.expires_at || new Date(Date.now() + 365*24*60*60*1000).toISOString(),
          registration_date: row.purchase_date,
          status: row.status || 'active'
        };
      });
      return NextResponse.json({ success: true, domains });
    } catch (dbErr) {
      console.error('Failed to fetch domains:', dbErr);
      return NextResponse.json({ success: true, domains: [] });
    }
  }

  // Exact domain typed by the user (if any)
  const parts = domain.split('.');
  const baseName = parts[0].toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (!baseName) {
    return NextResponse.json({ error: 'Invalid domain name' }, { status: 400 });
  }

  const requestedTld = parts.length > 1 ? parts[1].toLowerCase() : null;
  const typedDomain = requestedTld ? `${baseName}.${requestedTld}` : null;

  const tlds = [
    'com', 'net', 'org', 'co', 'biz', 'info', 'me', 'io', 
    'ai', 'dev', 'app', 'online', 'store', 'shop', 'tech', 
    'site', 'website', 'space', 'fun', 'xyz', 'pro', 'tv', 'cc'
  ];
  const results: any[] = [];
  const MARKUP = 5.00; // Profit markup

  try {
    // Fetch global pricing WITHOUT API keys to bypass rate limits
    const response = await fetch('https://api.porkbun.com/api/json/v3/pricing/get', { method: 'GET' });
    const data = await response.json();
    
    if (data.status === 'SUCCESS' && data.pricing) {
      // Prepare checks for all TLDs in parallel to optimize response time
      const checkPromises = tlds.map(async (tld) => {
        if (!data.pricing[tld]) return null;
        
        const currentDomain = `${baseName}.${tld}`;
        const pricing = data.pricing[tld];
        
        // If it's the exact domain typed by the user, we try Porkbun API check first
        let available = true;
        if (typedDomain && currentDomain === typedDomain) {
          try {
            const apiResult = await checkDomainAvailability(currentDomain);
            available = apiResult.available;
          } catch (apiError: any) {
            console.warn(`Porkbun API check failed for ${currentDomain}, falling back to DNS:`, apiError.message);
            // Fallback to DNS if rate limited
            const taken = await isDomainTakenDnsWithTimeout(currentDomain);
            available = !taken;
          }
        } else {
          // Check other TLDs using fast DNS lookup
          const taken = await isDomainTakenDnsWithTimeout(currentDomain);
          available = !taken;
        }

        return {
          domain: currentDomain,
          available,
          pricing: {
            registration: (parseFloat(pricing.registration) + MARKUP).toFixed(2)
          }
        };
      });

      const resolvedResults = await Promise.all(checkPromises);
      for (const res of resolvedResults) {
        if (res) {
          results.push(res);
        }
      }
    }
  } catch (error) {
    console.error("Failed to fetch global pricing", error);
  }

  return NextResponse.json({ results });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { domain, years = 1, userId = 1 } = body; // Simplified user auth for now

    if (!domain) {
      return NextResponse.json({ error: 'Domain is required' }, { status: 400 });
    }

    // 1. Ensure the domain is available and get pricing
    const domainCheck = await checkDomainAvailability(domain);
    if (!domainCheck || !domainCheck.available) {
      return NextResponse.json({ error: 'Domain is no longer available for registration.' }, { status: 400 });
    }

    // 2. Calculate final cost
    const MARKUP = 5.00;
    const cost = (parseFloat(domainCheck.price) + MARKUP) * years;
    
    // 3. Register the domain via Porkbun API
    // WARNING: This will charge the Porkbun account if executed. 
    // Uncomment the next line to enable real registration when ready!
    // const result = await registerDomain(domain, years);

    // 4. Record purchase in our database
    await query(`
      CREATE TABLE IF NOT EXISTS domain_purchases (
        id SERIAL PRIMARY KEY,
        user_id INTEGER,
        domain_name VARCHAR(255) NOT NULL,
        cost DECIMAL(10, 2),
        purchase_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        expires_at TIMESTAMP,
        status VARCHAR(50) DEFAULT 'active'
      )
    `);
    // Ensure status column exists (migration)
    await query(`ALTER TABLE domain_purchases ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'active'`);

    const mode = process.env.DOMAINS_FULFILLMENT || 'manual';
    let finalStatus = 'active';

    if (mode === 'api') {
      try {
        // Try Porkbun API registration
        // const result = await registerDomain(domain, years);
        finalStatus = 'active';
      } catch (apiErr: any) {
        console.error('Porkbun API registration failed, falling back to manual:', apiErr);
        finalStatus = 'pending_manual';
      }
    } else {
      finalStatus = 'pending_manual';
    }

    await query(
      `INSERT INTO domain_purchases (user_id, domain_name, cost, expires_at, status) 
       VALUES ($1, $2, $3, NOW() + INTERVAL '1 year' * $4, $5)`,
      [userId, domain, cost, years, finalStatus]
    );

    return NextResponse.json({
      success: true,
      message: finalStatus === 'active' 
        ? `Domain ${domain} successfully registered for ${years} year(s)!`
        : `Domain registration request for ${domain} received (Manual Mode).`,
      cost: cost,
      status: finalStatus
    });

  } catch (error: any) {
    console.error('Domain Registration Error:', error);
    return NextResponse.json({ error: error.message || 'Failed to process domain registration' }, { status: 500 });
  }
}
