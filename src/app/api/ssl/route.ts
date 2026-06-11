import { NextResponse } from 'next/server';
import { 
  getAllProducts, 
  getProductPrice, 
  generateCSR, 
  addSSLOrder, 
  getOrderStatus 
} from '@/lib/api/gogetssl';
import { query } from '@/lib/db';

function calculateResellerPrice(originalPrice: number): number {
  if (originalPrice <= 30.00) {
    return originalPrice + 5.00;
  } else if (originalPrice <= 100.00) {
    return originalPrice + 10.00;
  } else if (originalPrice <= 300.00) {
    return originalPrice + 25.00;
  } else if (originalPrice <= 1000.00) {
    return originalPrice + 75.00;
  } else {
    return originalPrice + 150.00;
  }
}

const sslCatalog = [
  // SecureTrust Brand (Whitelabeled GoGetSSL)
  { id: 65, name: 'SecureTrust 90-day Trial SSL', brand: 'SecureTrust', wildcard: 'no', type: 'DV', originalPrice: 1.75 },
  { id: 66, name: 'SecureTrust Domain SSL', brand: 'SecureTrust', wildcard: 'no', type: 'DV', originalPrice: 6.00 },
  { id: 67, name: 'SecureTrust Wildcard SSL', brand: 'SecureTrust', wildcard: 'yes', type: 'DV', originalPrice: 60.00 },
  { id: 68, name: 'SecureTrust Multi-Domain SSL', brand: 'SecureTrust', wildcard: 'no', type: 'DV', originalPrice: 18.00 },
  { id: 139, name: 'SecureTrust Multi-Domain Wildcard SSL', brand: 'SecureTrust', wildcard: 'yes', type: 'DV', originalPrice: 126.00 },
  { id: 134, name: 'SecureTrust BusinessTrust', brand: 'SecureTrust', wildcard: 'no', type: 'OV', originalPrice: 34.00 },
  { id: 132, name: 'SecureTrust BusinessTrust EV', brand: 'SecureTrust', wildcard: 'no', type: 'EV', originalPrice: 70.00 },
  { id: 133, name: 'SecureTrust BusinessTrust EV SAN', brand: 'SecureTrust', wildcard: 'no', type: 'EV', originalPrice: 140.00 },
  { id: 136, name: 'SecureTrust BusinessTrust SAN', brand: 'SecureTrust', wildcard: 'no', type: 'OV', originalPrice: 76.00 },
  { id: 135, name: 'SecureTrust BusinessTrust Wildcard', brand: 'SecureTrust', wildcard: 'yes', type: 'OV', originalPrice: 115.00 },
  { id: 137, name: 'SecureTrust Code Signing', brand: 'SecureTrust', wildcard: 'no', type: 'OV', originalPrice: 247.95 },
  { id: 138, name: 'SecureTrust EV Code Signing', brand: 'SecureTrust', wildcard: 'no', type: 'EV', originalPrice: 324.95 },
  { id: 144, name: 'SecureTrust Public IP SAN', brand: 'SecureTrust', wildcard: 'no', type: 'DV', originalPrice: 18.00 },
  { id: 185, name: 'SecureTrust Secure Domain SSL', brand: 'SecureTrust', wildcard: 'no', type: 'DV', originalPrice: 25.00 },
  { id: 191, name: 'Common Mark Certificate (CMC)', brand: 'SecureTrust', wildcard: 'no', type: 'OV', originalPrice: 1009.80 },

  // ApexSign Brand
  { id: 175, name: 'ApexSign Basic EV SSL', brand: 'ApexSign', wildcard: 'no', type: 'EV', originalPrice: 368.00 },
  { id: 173, name: 'ApexSign Basic OV', brand: 'ApexSign', wildcard: 'no', type: 'OV', originalPrice: 256.47 },
  { id: 39, name: 'ApexSign Code Signing SSL', brand: 'ApexSign', wildcard: 'no', type: 'OV', originalPrice: 427.14 },
  { id: 178, name: 'ApexSign DocSign Individual (500)', brand: 'ApexSign', wildcard: 'no', type: 'OV', originalPrice: 324.42 },
  { id: 176, name: 'ApexSign DocSign Organization (2000)', brand: 'ApexSign', wildcard: 'no', type: 'OV', originalPrice: 495.62 },
  { id: 177, name: 'ApexSign DocSign Organization (5000)', brand: 'ApexSign', wildcard: 'no', type: 'OV', originalPrice: 766.12 },
  { id: 89, name: 'ApexSign EV Code Signing Certificate', brand: 'ApexSign', wildcard: 'no', type: 'EV', originalPrice: 598.34 },
  { id: 182, name: 'ApexSign EV Multi-Domain', brand: 'ApexSign', wildcard: 'no', type: 'EV', originalPrice: 701.82 },
  { id: 180, name: 'ApexSign Multi-Domain SSL', brand: 'ApexSign', wildcard: 'no', type: 'OV', originalPrice: 704.30 },
  { id: 41, name: 'ApexSign Secure Site', brand: 'ApexSign', wildcard: 'no', type: 'OV', originalPrice: 414.40 },
  { id: 44, name: 'ApexSign Secure Site EV', brand: 'ApexSign', wildcard: 'no', type: 'EV', originalPrice: 957.60 },
  { id: 42, name: 'ApexSign Secure Site PRO', brand: 'ApexSign', wildcard: 'no', type: 'OV', originalPrice: 1032.80 },
  { id: 43, name: 'ApexSign Secure Site PRO EV', brand: 'ApexSign', wildcard: 'no', type: 'EV', originalPrice: 1479.20 },
  { id: 113, name: 'ApexSign Secure Site PRO Wildcard', brand: 'ApexSign', wildcard: 'yes', type: 'OV', originalPrice: 3936.80 },
  { id: 84, name: 'ApexSign Secure Site Wildcard', brand: 'ApexSign', wildcard: 'yes', type: 'OV', originalPrice: 1976.00 },
  { id: 174, name: 'ApexSign Wildcard SSL', brand: 'ApexSign', wildcard: 'yes', type: 'OV', originalPrice: 784.00 },
  { id: 172, name: 'Secure Email for Business', brand: 'ApexSign', wildcard: 'no', type: 'OV', originalPrice: 34.24 },
  { id: 171, name: 'Secure Email for Individual', brand: 'ApexSign', wildcard: 'no', type: 'DV', originalPrice: 9.42 },
  { id: 184, name: 'Verified Mark Certificate (VMC)', brand: 'ApexSign', wildcard: 'no', type: 'EV', originalPrice: 1363.34 },

  // CertShield Brand
  { id: 78, name: 'CertShield Code Signing SSL', brand: 'CertShield', wildcard: 'no', type: 'OV', originalPrice: 294.79 },
  { id: 181, name: 'CertShield Document Signing Certificate', brand: 'CertShield', wildcard: 'no', type: 'OV', originalPrice: 190.00 },
  { id: 125, name: 'CertShield EnterpriseSSL', brand: 'CertShield', wildcard: 'no', type: 'OV', originalPrice: 270.00 },
  { id: 126, name: 'CertShield EnterpriseSSL Pro', brand: 'CertShield', wildcard: 'no', type: 'OV', originalPrice: 699.00 },
  { id: 129, name: 'CertShield EnterpriseSSL Pro EV', brand: 'CertShield', wildcard: 'no', type: 'EV', originalPrice: 1075.00 },
  { id: 130, name: 'CertShield EnterpriseSSL Pro EV MDC', brand: 'CertShield', wildcard: 'no', type: 'EV', originalPrice: 2799.00 },
  { id: 127, name: 'CertShield EnterpriseSSL Pro Wildcard', brand: 'CertShield', wildcard: 'yes', type: 'OV', originalPrice: 1199.00 },
  { id: 75, name: 'CertShield Essential SSL', brand: 'CertShield', wildcard: 'no', type: 'DV', originalPrice: 17.12 },
  { id: 76, name: 'CertShield Essential Wildcard SSL', brand: 'CertShield', wildcard: 'yes', type: 'DV', originalPrice: 95.23 },
  { id: 131, name: 'CertShield EV Code Signing SSL', brand: 'CertShield', wildcard: 'no', type: 'EV', originalPrice: 386.32 },
  { id: 55, name: 'CertShield EV SSL', brand: 'CertShield', wildcard: 'no', type: 'EV', originalPrice: 148.73 },
  { id: 47, name: 'CertShield InstantSSL', brand: 'CertShield', wildcard: 'no', type: 'OV', originalPrice: 37.45 },
  { id: 49, name: 'CertShield InstantSSL Premium', brand: 'CertShield', wildcard: 'no', type: 'OV', originalPrice: 80.25 },
  { id: 50, name: 'CertShield InstantSSL Premium Wildcard', brand: 'CertShield', wildcard: 'yes', type: 'OV', originalPrice: 160.50 },
  { id: 48, name: 'CertShield InstantSSL Pro', brand: 'CertShield', wildcard: 'no', type: 'OV', originalPrice: 51.36 },
  { id: 86, name: 'CertShield Intel vPro AMT', brand: 'CertShield', wildcard: 'no', type: 'DV', originalPrice: 112.00 },
  { id: 57, name: 'CertShield Multi-Domain EV SSL', brand: 'CertShield', wildcard: 'no', type: 'EV', originalPrice: 309.23 },
  { id: 54, name: 'CertShield Multi-Domain SSL', brand: 'CertShield', wildcard: 'no', type: 'OV', originalPrice: 129.00 },
  { id: 100, name: 'CertShield Multi-Domain Wildcard SSL', brand: 'CertShield', wildcard: 'yes', type: 'OV', originalPrice: 288.90 },
  { id: 45, name: 'CertShield PositiveSSL', brand: 'CertShield', wildcard: 'no', type: 'DV', originalPrice: 8.03 },
  { id: 118, name: 'CertShield PositiveSSL EV', brand: 'CertShield', wildcard: 'no', type: 'EV', originalPrice: 99.98 },
  { id: 119, name: 'CertShield PositiveSSL EV MDC', brand: 'CertShield', wildcard: 'no', type: 'EV', originalPrice: 180.00 },
  { id: 77, name: 'CertShield PositiveSSL Multi-Domain', brand: 'CertShield', wildcard: 'no', type: 'DV', originalPrice: 20.87 },
  { id: 99, name: 'CertShield PositiveSSL Multi-Domain Wildcard', brand: 'CertShield', wildcard: 'yes', type: 'DV', originalPrice: 181.90 },
  { id: 63, name: 'CertShield PositiveSSL Multi-Domain Wildcard (3 SAN)', brand: 'CertShield', wildcard: 'yes', type: 'DV', originalPrice: 266.43 },
  { id: 46, name: 'CertShield PositiveSSL Wildcard', brand: 'CertShield', wildcard: 'yes', type: 'DV', originalPrice: 88.81 },
  { id: 82, name: 'CertShield SSL Certificate', brand: 'CertShield', wildcard: 'no', type: 'DV', originalPrice: 58.85 },
  { id: 85, name: 'CertShield SSL UCC DV', brand: 'CertShield', wildcard: 'no', type: 'DV', originalPrice: 101.65 },
  { id: 53, name: 'CertShield SSL UCC OV', brand: 'CertShield', wildcard: 'no', type: 'OV', originalPrice: 129.00 },
  { id: 105, name: 'CertShield SSL Wildcard', brand: 'CertShield', wildcard: 'yes', type: 'DV', originalPrice: 187.25 },
  { id: 120, name: 'CertShield UCC DV Wildcard SSL', brand: 'CertShield', wildcard: 'yes', type: 'DV', originalPrice: 288.90 },
  { id: 128, name: 'CertShield UCC OV Wildcard SSL', brand: 'CertShield', wildcard: 'yes', type: 'OV', originalPrice: 288.90 },
  { id: 90, name: 'SMIME Mailbox Validation Multipurpose (MVM)', brand: 'CertShield', wildcard: 'no', type: 'DV', originalPrice: 27.25 },
  { id: 87, name: 'SMIME Mailbox Validation Strict (MVS)', brand: 'CertShield', wildcard: 'no', type: 'DV', originalPrice: 11.50 },
  { id: 88, name: 'SMIME Organization Validation Multipurpose (OVM)', brand: 'CertShield', wildcard: 'no', type: 'OV', originalPrice: 34.75 },

  // GlobalTrust Brand
  { id: 26, name: 'GlobalTrust QuickSSL Premium', brand: 'GlobalTrust', wildcard: 'no', type: 'DV', originalPrice: 64.20 },
  { id: 12, name: 'GlobalTrust QuickSSL Premium SAN', brand: 'GlobalTrust', wildcard: 'no', type: 'DV', originalPrice: 160.00 },
  { id: 112, name: 'GlobalTrust QuickSSL Premium Wildcard', brand: 'GlobalTrust', wildcard: 'yes', type: 'DV', originalPrice: 230.05 },
  { id: 27, name: 'GlobalTrust TrueBusinessID', brand: 'GlobalTrust', wildcard: 'no', type: 'OV', originalPrice: 98.80 },
  { id: 29, name: 'GlobalTrust TrueBusinessID EV', brand: 'GlobalTrust', wildcard: 'no', type: 'EV', originalPrice: 198.08 },
  { id: 71, name: 'GlobalTrust TrueBusinessID EV SAN', brand: 'GlobalTrust', wildcard: 'no', type: 'EV', originalPrice: 446.45 },
  { id: 30, name: 'GlobalTrust TrueBusinessID SAN', brand: 'GlobalTrust', wildcard: 'no', type: 'OV', originalPrice: 233.79 },
  { id: 25, name: 'GlobalTrust TrueBusinessID SAN Wildcard', brand: 'GlobalTrust', wildcard: 'yes', type: 'OV', originalPrice: 568.47 },
  { id: 28, name: 'GlobalTrust TrueBusinessID Wildcard', brand: 'GlobalTrust', wildcard: 'yes', type: 'OV', originalPrice: 413.35 },

  // SwiftCert Brand
  { id: 36, name: 'SwiftCert SSL 123', brand: 'SwiftCert', wildcard: 'no', type: 'DV', originalPrice: 42.80 },
  { id: 111, name: 'SwiftCert SSL 123 Wildcard', brand: 'SwiftCert', wildcard: 'yes', type: 'DV', originalPrice: 224.70 },
  { id: 24, name: 'SwiftCert SSL Web Server Multi-Domain Wildcard', brand: 'SwiftCert', wildcard: 'yes', type: 'OV', originalPrice: 526.93 },
  { id: 37, name: 'SwiftCert Web Server EV', brand: 'SwiftCert', wildcard: 'no', type: 'EV', originalPrice: 198.08 },
  { id: 35, name: 'SwiftCert Web Server SSL', brand: 'SwiftCert', wildcard: 'no', type: 'OV', originalPrice: 99.99 },
  { id: 38, name: 'SwiftCert Wildcard SSL Certificate', brand: 'SwiftCert', wildcard: 'yes', type: 'OV', originalPrice: 344.27 },

  // ExpressSSL Brand
  { id: 31, name: 'ExpressSSL Standard', brand: 'ExpressSSL', wildcard: 'no', type: 'DV', originalPrice: 12.78 },
  { id: 32, name: 'ExpressSSL WildcardSSL', brand: 'ExpressSSL', wildcard: 'yes', type: 'DV', originalPrice: 112.35 }
];

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('order_id');

    if (orderId) {
      const statusData = await getOrderStatus(parseInt(orderId));
      return NextResponse.json({ success: true, status: statusData });
    }

    // Try fetching products directly from GoGetSSL reseller API
    let products: any[] = [];
    try {
      products = await getAllProducts();
    } catch (e) {
      console.warn("Could not fetch products from live GoGetSSL API, using fallback catalog:", e);
    }

    // Map catalog and override prices dynamically if API is working
    const results = await Promise.all(sslCatalog.map(async (c: any) => {
      let finalPrice = calculateResellerPrice(c.originalPrice);
      let liveFound = false;
      
      const liveProduct = products.find((p: any) => parseInt(p.id) === c.id);
      if (liveProduct) {
        try {
          const prices = await getProductPrice(c.id);
          const price12 = prices.find((pr: any) => pr.period === 12);
          if (price12) {
            const orig = parseFloat(price12.price);
            finalPrice = calculateResellerPrice(orig);
            liveFound = true;
          }
        } catch (priceErr) {
          // Ignore and use default catalog pricing
        }
      }

      return {
        ...c,
        resellerPrice: finalPrice.toFixed(2),
        live: liveFound
      };
    }));

    return NextResponse.json({ success: true, products: results });
  } catch (error: any) {
    console.error('GoGetSSL GET Error:', error);
    return NextResponse.json({ success: true, products: sslCatalog, note: 'Static fallback loaded' });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { domain, productId = 66, dcvMethod = 'dns', approverEmail } = body;

    if (!domain) {
      return NextResponse.json({ error: 'Domain name is required' }, { status: 400 });
    }

    const mode = process.env.SSL_FULFILLMENT || 'manual';

    let csrCode = '';
    let privateKey = '';
    let orderId = '';
    let status = 'pending_manual';

    // 1. Generate CSR
    if (mode === 'api') {
      try {
        console.log(`Generating CSR via GoGetSSL API for ${domain}...`);
        const csrData = await generateCSR(domain);
        csrCode = csrData.csr_code;
        privateKey = csrData.csr_key;
      } catch (csrErr: any) {
        console.warn('API CSR generation failed, using fallback mock generation:', csrErr.message);
        csrCode = `-----BEGIN CERTIFICATE REQUEST-----\nMOCK_CSR_FOR_${domain.toUpperCase()}_GEN_${Date.now()}\n-----END CERTIFICATE REQUEST-----`;
        privateKey = `-----BEGIN PRIVATE KEY-----\nMOCK_KEY_FOR_${domain.toUpperCase()}_GEN_${Date.now()}\n-----END PRIVATE KEY-----`;
      }
    } else {
      csrCode = `-----BEGIN CERTIFICATE REQUEST-----\nMOCK_CSR_FOR_${domain.toUpperCase()}_GEN_${Date.now()}\n-----END CERTIFICATE REQUEST-----`;
      privateKey = `-----BEGIN PRIVATE KEY-----\nMOCK_KEY_FOR_${domain.toUpperCase()}_GEN_${Date.now()}\n-----END PRIVATE KEY-----`;
    }

    // 2. Submit order to GoGetSSL API or handle manually
    if (mode === 'api') {
      try {
        console.log(`Placing GoGetSSL API order for ${domain} (Product ${productId})...`);
        const orderData = await addSSLOrder(
          parseInt(productId),
          12, // 1 year
          csrCode,
          dcvMethod,
          approverEmail
        );
        if (orderData && !orderData.error) {
          orderId = orderData.order_id || 'api_order_' + Math.floor(100000 + Math.random() * 900000);
          status = 'pending';
        } else {
          console.warn('GoGetSSL order returned error, falling back to manual queue:', orderData.message);
          orderId = 'manual_fallback_' + Math.floor(100000 + Math.random() * 900000);
          status = 'pending_manual';
        }
      } catch (orderErr: any) {
        console.warn('GoGetSSL API order failed, falling back to manual queue:', orderErr.message);
        orderId = 'manual_fallback_' + Math.floor(100000 + Math.random() * 900000);
        status = 'pending_manual';
      }
    } else {
      orderId = 'manual_order_' + Math.floor(100000 + Math.random() * 900000);
      status = 'pending_manual';
    }

    // 3. Record SSL purchase in our database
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

    // Ensure columns exist (for db schema updates)
    await query(`ALTER TABLE ssl_purchases ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'pending'`);
    await query(`ALTER TABLE ssl_purchases ADD COLUMN IF NOT EXISTS certificate_crt TEXT`);

    await query(
      `INSERT INTO ssl_purchases (domain_name, order_id, product_id, csr_code, private_key, dcv_method, status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        domain, 
        orderId, 
        productId, 
        csrCode, 
        privateKey, 
        dcvMethod, 
        status
      ]
    );

    return NextResponse.json({
      success: true,
      message: status === 'pending_manual'
        ? `SSL certificate purchase request for ${domain} received (Manual Mode).`
        : `SSL order successfully initialized for ${domain}!`,
      order: {
        order_id: orderId,
        status: status
      },
      private_key: privateKey
    });

  } catch (error: any) {
    console.error('SSL Order POST Error:', error);
    return NextResponse.json({ error: error.message || 'Failed to place SSL order' }, { status: 500 });
  }
}
