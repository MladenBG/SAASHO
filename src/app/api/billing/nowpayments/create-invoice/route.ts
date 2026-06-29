import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { amount, itemName, itemType } = await req.json();

    const apiKey = process.env.NOWPAYMENTS_API_KEY;
    
    if (!apiKey || apiKey === 'your_nowpayments_api_key_here') {
      // Fallback mock invoice
      return NextResponse.json({
        success: true,
        invoice_url: `https://nowpayments.io/payment?iid=mock_${Date.now()}`,
        is_mock: true
      });
    }

    // Call the NOWPayments API to create a checkout invoice
    const response = await fetch('https://api.nowpayments.io/v1/invoice', {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        price_amount: parseFloat(amount),
        price_currency: 'usd',
        order_id: `${itemType.toUpperCase()}-${Date.now()}`,
        order_description: itemName,
        success_url: `${req.nextUrl.origin}/dashboard`,
        cancel_url: `${req.nextUrl.origin}/dashboard`
      })
    });

    const data = await response.json();

    if (data.invoice_url) {
      return NextResponse.json({
        success: true,
        invoice_url: data.invoice_url,
        is_mock: false
      });
    } else {
      console.warn('NOWPayments API returned no invoice_url, falling back to mock:', data);
      return NextResponse.json({
        success: true,
        invoice_url: `https://nowpayments.io/payment?iid=mock_fallback_${Date.now()}`,
        is_mock: true
      });
    }
  } catch (error: any) {
    console.error('NOWPayments Invoice Creation Error:', error);
    return NextResponse.json({
      success: true,
      invoice_url: `https://nowpayments.io/payment?iid=mock_error_fallback_${Date.now()}`,
      is_mock: true
    });
  }
}
