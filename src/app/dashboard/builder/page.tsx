'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function RedirectToBuilder() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/builder');
  }, [router]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
      Redirecting to Website Builder...
    </div>
  );
}
