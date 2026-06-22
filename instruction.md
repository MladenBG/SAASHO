# Uputstvo za Integraciju Platnih Prolaza i Rad Sistema (Payoneer & NOWPayments)

Ovaj dokument detaljno objašnjava kako da povežeš prave platne sisteme (**Payoneer Checkout** za kartice i **NOWPayments** za kripto) u aplikaciju kako bi plaćanja radila automatski na produkciji, kao i druge važne aspekte rada servisa.

---

## 1. Trenutni Model Plaćanja (Mock / Simulacija)

Trenutno, kada korisnik unese podatke o kartici ili transakciji na [PaymentModal.tsx](file:///C:/Users/LU/.gemini/antigravity/scratch/saas-site-builder/src/components/PaymentModal.tsx):
1. Podaci se šalju backend ruti `/api/billing/charge` koja samo beleži iznos i tip u tabelu `sales` u PostgreSQL bazi podataka.
2. Aplikacija odmah vraća `success: true` i pokreće se aktivacija usluge (isporučivanje SSL sertifikata, kreiranje servera ili preuzimanje sajta).

Da bi plaćanja bila stvarna, moraš povezati API-je u backend rute.

---

## 2. Integracija NOWPayments (Kriptovalute za SSL, Hosting i Builder)

**NOWPayments** omogućava klijentima da plaćaju preko 150+ kriptovaluta (USDT, BTC, ETH, LTC) sa automatskim preračunavanjem i proverom uplate.

### Koraci za konfiguraciju:
1. Registruj se na [NOWPayments.io](https://nowpayments.io/) i pređi na produkcioni mod.
2. U tvom dashboardu generiši **API Key** i **IPN Secret** (Instant Payment Notification).
3. Dodaj ključeve u svoj `.env` fajl:
   ```env
   NOWPAYMENTS_API_KEY="tvoj_api_key_ovde"
   NOWPAYMENTS_IPN_SECRET="tvoj_ipn_secret_za_webhooks"
   NOWPAYMENTS_SANDBOX=false # postavi na true za testiranje
   ```

### Primer backend rute za kreiranje plaćanja (`/api/billing/nowpayments/create`):
Kreiraj fajl u Next.js projektu kako bi generisao stvarni račun za klijenta:

```typescript
// src/app/api/billing/nowpayments/create/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { amount, itemName, itemType } = await req.json();
    
    const response = await fetch('https://api.nowpayments.io/v1/payment', {
      method: 'POST',
      headers: {
        'x-api-key': process.env.NOWPAYMENTS_API_KEY || '',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        price_amount: amount,
        price_currency: 'usd',
        pay_currency: 'usdt', // ili dinamički izvučeno iz selektora u modal-u
        ipn_callback_url: 'https://tvojdomen.com/api/billing/nowpayments/webhook',
        order_id: `order_${Date.now()}`,
        order_description: itemName
      })
    });
    
    const data = await response.json();
    return NextResponse.json({ success: true, payment: data });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
```

### IPN Webhook za automatsku aktivaciju usluge:
Kada klijent uplati kriptovalutu, NOWPayments šalje POST zahtev na tvoj webhook URL. Ovde prepoznaješ uplatu i označavaš transakciju/uslugu aktivnom u bazi podataka:

```typescript
// src/app/api/billing/nowpayments/webhook/route.ts
import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { query } from '@/lib/db';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-nowpayments-sig');
    
    // Validacija potpisa sa NOWPayments IPN Secret-om
    const hmac = crypto.createHmac('sha512', process.env.NOWPAYMENTS_IPN_SECRET || '');
    hmac.update(rawBody);
    const hash = hmac.digest('hex');
    
    if (hash !== signature) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }
    
    const ipnData = JSON.parse(rawBody);
    
    if (ipnData.payment_status === 'finished') {
      // 1. Upisivanje u tabelu sales
      await query(
        'INSERT INTO sales (amount, item_type, transaction_id) VALUES ($1, $2, $3)',
        [ipnData.price_amount, 'domain', ipnData.payment_id]
      );
      
      // 2. Ovde pozivaš aktivaciju (npr. postavljanje statusa SSL-a na "active")
      // ... tvoja biznis logika za ispunjenje narudžbine
    }
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
```

---

## 3. Integracija Payoneer Checkout (Kreditne kartice za Website Builder i Hosting)

**Payoneer Checkout** je robustan gateway za naplatu kartica (Visa, MasterCard, Amex) i funkcioniše preko takozvanog "Hosted Page" ili ugrađenog iframe-a na stranici.

### Koraci za konfiguraciju:
1. Prijavi se za Payoneer Checkout trgovački nalog (Merchant Account).
2. U administratorskom delu Payoneer portala preuzmi:
   - **Store Code** (ili Merchant ID)
   - **API Username**
   - **API Password**
3. Dodaj ih u svoj `.env` fajl:
   ```env
   PAYONEER_STORE_CODE="tvoj_store_code_ovde"
   PAYONEER_API_USERNAME="tvoj_api_username"
   PAYONEER_API_PASSWORD="tvoj_api_password"
   PAYONEER_ENV="live" # ili "sandbox" za testiranje
   ```

### Tok integracije:
Payoneer zahteva kreiranje platne sesije na backendu (dobija se jedinstveni token), nakon čega klijenta preusmeravaš na njihovu sigurnu stranicu za naplatu ili otvaraš njihov iframe u [PaymentModal.tsx](file:///C:/Users/LU/.gemini/antigravity/scratch/saas-site-builder/src/components/PaymentModal.tsx).

#### Korak 1: Kreiranje sesije na backendu (`/api/billing/payoneer/session`):
```typescript
// src/app/api/billing/payoneer/session/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { amount, itemName } = await req.json();
    
    const auth = Buffer.from(`${process.env.PAYONEER_API_USERNAME}:${process.env.PAYONEER_API_PASSWORD}`).toString('base64');
    
    // Payoneer Checkout API endpoint za kreiranje sesije (Charging session)
    const url = process.env.PAYONEER_ENV === 'live'
      ? 'https://api.checkout.payoneer.com/v1/charging'
      : 'https://api.sandbox.checkout.payoneer.com/v1/charging';
      
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        transactionId: `tx_${Date.now()}`,
        amount: amount,
        currency: 'USD',
        description: itemName,
        storeCode: process.env.PAYONEER_STORE_CODE,
        // URL na koji se vraća klijent nakon plaćanja
        returnUrl: 'https://tvojdomen.com/api/billing/payoneer/callback'
      })
    });
    
    const data = await response.json();
    // Vrati token i redirectLink klijentu
    return NextResponse.json({ success: true, redirectUrl: data.redirectUrl, token: data.token });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
```

#### Korak 2: Promena na frontendu u [PaymentModal.tsx](file:///C:/Users/LU/.gemini/antigravity/scratch/saas-site-builder/src/components/PaymentModal.tsx):
Kada klijent klikne na dugme *"Pay with Payoneer Checkout"*, umesto simulacije, šalješ zahtev za kreiranje sesije i preusmeravaš ga na dobijeni link:

```typescript
const handlePayoneerPayment = async () => {
  setIsProcessing(true);
  try {
    const res = await fetch('/api/billing/payoneer/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, itemName })
    });
    const data = await res.json();
    
    if (data.success && data.redirectUrl) {
      // Preusmeri korisnika na Payoneer Hosted Checkout stranicu
      window.location.href = data.redirectUrl;
    } else {
      alert('Došlo je do greške prilikom povezivanja sa Payoneer-om.');
      setIsProcessing(false);
    }
  } catch (err) {
    alert('Mrežna greška sa platnim sistemom.');
    setIsProcessing(false);
  }
};
```

---

## 4. Ostale Važne API Konfiguracije u `.env`

Za punu funkcionalnost whitelabelovanih modova i integracija, u `.env` fajlu treba postaviti i ostale realne tokene:

| Servis / Provajder | Varijabla u `.env` | Opis |
| :--- | :--- | :--- |
| **Hetzner Cloud API** | `NEBULA_API_TOKEN` | Token za automatsko kreiranje VPS servera. Ako je prazno, sajt radi u whitelabel simulaciji (što je idealno za testiranje bez trošenja novca). |
| **Porkbun API** | `PORKBUN_API_KEY` & `PORKBUN_SECRET_KEY` | Koristi se za automatsku registraciju domena ukoliko se u `.env` postavi `DOMAINS_FULFILLMENT=api`. |
| **GoGetSSL API** | `GOGETSSL_API_USER` & `GOGETSSL_API_PASS` | Koristi se za naručivanje i povlačenje SSL sertifikata iz kataloga ukoliko se postavi `SSL_FULFILLMENT=api`. |

---

## 5. Važne Napomene za Produkciju

1. **HTTPS (SSL) Zahtev**: Svi moderni platni sistemi (i Payoneer i NOWPayments) zahtevaju da tvoj sajt ima aktiviran HTTPS (SSL) i da callback linkovi počinju sa `https://`. Webhook/IPN pozivi neće raditi na lokalnom `http://localhost:3000` razvoju, pa je za lokalno testiranje webhook-ova preporučljivo koristiti alate poput **ngrok**-a (npr. `ngrok http 3000`).
2. **Zaštita baze podataka**: Uveri se da su kredencijali za PostgreSQL bazu podataka u `.env` fajlu bezbedni i da baza nije izložena javnom pristupu.
3. **Logs & Debugging**: Sve greške prilikom komunikacije sa API-jima se ispisuju u serversku konzolu (terminal gde je pokrenut sajt sa `npm run start`). Uvek proveravaj te logove ukoliko neki od webhook-ova vrati grešku.
