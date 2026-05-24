export interface DomainSearchInfo {
  domain: string;
  available: boolean;
  price: number;
}

export async function searchDomain(domainName: string): Promise<DomainSearchInfo[]> {
  const sanitized = domainName.toLowerCase().replace(/[^a-z0-9-.]/g, '');
  if (!sanitized) return [];

  // Parse root name
  const dotIndex = sanitized.indexOf('.');
  const base = dotIndex === -1 ? sanitized : sanitized.substring(0, dotIndex);

  const tlds = ['.com', '.net', '.org', '.io', '.co', '.me'];
  return tlds.map(tld => {
    const full = `${base}${tld}`;
    // Simulate some logic for mock availability
    const isAvailable = base.length > 3 && !['google', 'apple', 'facebook', 'netflix', 'microsoft'].includes(base);
    let price = 8.99;
    if (tld === '.io') price = 29.99;
    if (tld === '.co') price = 14.99;
    if (tld === '.me') price = 5.99;

    return {
      domain: full,
      available: isAvailable,
      price,
    };
  });
}

export async function registerDomainAndIssueSSL(domainName: string): Promise<{
  success: boolean;
  sslStatus: string;
  expiry: Date;
}> {
  // Simulate reseller registrar registration + Let's Encrypt ACME verification
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        sslStatus: 'active',
        expiry: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // Let's Encrypt certificates expire in 90 days
      });
    }, 1000);
  });
}
