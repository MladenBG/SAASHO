const GOGETSSL_API_URL = 'https://my.gogetssl.com/api';

interface GoGetSSLLoginResponse {
  key?: string;
  error?: boolean;
  message?: string;
}

export async function getAuthKey(): Promise<string> {
  const username = process.env.GOGETSSL_USERNAME;
  const password = process.env.GOGETSSL_API_PASSWORD;

  if (!username || !password) {
    throw new Error('GoGetSSL API credentials are missing in environment variables');
  }

  const response = await fetch(`${GOGETSSL_API_URL}/auth`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      user: username,
      pass: password,
    }),
  });

  const data: GoGetSSLLoginResponse = await response.json();
  if (data.error || !data.key) {
    throw new Error(data.message || 'GoGetSSL Authentication failed');
  }

  return data.key;
}

export async function generateCSR(domain: string) {
  const response = await fetch(`${GOGETSSL_API_URL}/tools/csr/generate/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      csr_commonname: domain,
      csr_organization: 'Melting Host Customers',
      csr_department: 'IT',
      csr_city: 'Belgrade',
      csr_state: 'Serbia',
      csr_country: 'RS',
      csr_email: `admin@${domain}`,
    }),
  });

  const data = await response.json();
  if (!data.success) {
    throw new Error(data.message || 'Failed to generate CSR');
  }

  return {
    csr_code: data.csr_code,
    csr_key: data.csr_key,
  };
}

export async function addSSLOrder(
  productId: number,
  period: number,
  csr: string,
  dcvMethod: string,
  approverEmail?: string
) {
  const authKey = await getAuthKey();

  const bodyParams: any = {
    product_id: productId.toString(),
    period: period.toString(),
    csr: csr,
    dcv_method: dcvMethod,
    server_count: '1',
    webserver_type: '1', // Default webserver type id (usually Apache or Nginx)
  };

  if (dcvMethod === 'email' && approverEmail) {
    bodyParams.approver_email = approverEmail;
  }

  const response = await fetch(`${GOGETSSL_API_URL}/orders/add_ssl_order?auth_key=${authKey}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams(bodyParams),
  });

  const data = await response.json();
  if (data.error) {
    throw new Error(data.message || 'Failed to place SSL order');
  }

  return data;
}

export async function getOrderStatus(orderId: number) {
  const authKey = await getAuthKey();
  const response = await fetch(
    `${GOGETSSL_API_URL}/orders/get_order_status?auth_key=${authKey}&order_id=${orderId}`
  );
  const data = await response.json();
  return data;
}

export async function getOrderCommonDetails(orderId: number) {
  const authKey = await getAuthKey();
  const response = await fetch(
    `${GOGETSSL_API_URL}/orders/get_order_common_details?auth_key=${authKey}&order_id=${orderId}`
  );
  const data = await response.json();
  return data;
}

export async function getAllProducts() {
  const authKey = await getAuthKey();
  const response = await fetch(`${GOGETSSL_API_URL}/products/?auth_key=${authKey}`);
  const data = await response.json();
  if (data.error) {
    throw new Error(data.message || 'Failed to fetch GoGetSSL products');
  }
  return data.products || [];
}

export async function getProductPrice(productId: number) {
  const authKey = await getAuthKey();
  const response = await fetch(
    `${GOGETSSL_API_URL}/products/price/${productId}?auth_key=${authKey}`
  );
  const data = await response.json();
  if (data.error) {
    throw new Error(data.message || 'Failed to fetch GoGetSSL product price');
  }
  return data.product_price || [];
}
