import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const response = NextResponse.json({ success: true, message: 'Logged out successfully' });
  
  // Clear the cookie by setting maxAge to 0
  response.cookies.set({
    name: 'auth_session',
    value: '',
    httpOnly: true,
    maxAge: 0,
    path: '/'
  });

  return response;
}
