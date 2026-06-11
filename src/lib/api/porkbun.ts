const PORKBUN_API_URL = 'https://api.porkbun.com/api/json/v3';

interface PorkbunResponse {
  status: 'SUCCESS' | 'ERROR';
  message?: string;
  [key: string]: any;
}

export async function checkDomainAvailability(domain: string) {
  const apiKey = process.env.PORKBUN_API_KEY;
  const secretApiKey = process.env.PORKBUN_SECRET_KEY;

  if (!apiKey || !secretApiKey) {
    throw new Error('Porkbun API keys are missing');
  }

  const response = await fetch(`${PORKBUN_API_URL}/domain/checkDomain/${domain}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      apikey: apiKey,
      secretapikey: secretApiKey,
    }),
  });

  const data: PorkbunResponse = await response.json();
  if (data.status !== 'SUCCESS') {
    throw new Error(data.message || 'Failed to check domain');
  }

  return {
    available: data.response.avail === 'yes',
    price: data.response.price
  };
}

export async function registerDomain(domain: string, years: number = 1) {
  const apiKey = process.env.PORKBUN_API_KEY;
  const secretApiKey = process.env.PORKBUN_SECRET_KEY;

  if (!apiKey || !secretApiKey) {
    throw new Error('Porkbun API keys are missing');
  }

  const response = await fetch(`${PORKBUN_API_URL}/domain/create`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      apikey: apiKey,
      secretapikey: secretApiKey,
      domain: domain,
      years: years,
    }),
  });

  const data: PorkbunResponse = await response.json();
  if (data.status !== 'SUCCESS') {
    throw new Error(data.message || 'Failed to register domain');
  }

  return data;
}
