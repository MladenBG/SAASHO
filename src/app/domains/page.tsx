import DomainSearch from '@/components/DomainSearch';
import Navbar from '@/components/Navbar';

export default function DomainsPage() {
  return (
    <main style={{ minHeight: '100vh', background: 'var(--bg-main)', paddingTop: '100px', color: 'white' }}>
      <Navbar />
      
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '48px', fontWeight: 800, marginBottom: '20px' }}>
          Find Your Perfect Domain
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '20px', marginBottom: '60px', maxWidth: '600px', margin: '0 auto 60px' }}>
          Search for a custom domain name to secure your brand. Includes free SSL integration.
        </p>
        
        <DomainSearch />
      </div>
    </main>
  );
}
