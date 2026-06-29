import { Pool } from 'pg';
import fs from 'fs';
import path from 'path';

let pool: Pool | null = null;
let dbInitPromise: Promise<void> | null = null;

const hasCredentials = !!process.env.PGHOST;

if (hasCredentials) {
  pool = new Pool({
    host: process.env.PGHOST,
    port: parseInt(process.env.PGPORT || '5432'),
    database: process.env.PGDATABASE,
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  });

  const initDb = async () => {
    try {
      // Ensure columns exist on the users table (in case database schema is pre-existing and outdated)
      await pool!.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS first_name VARCHAR(100)");
      await pool!.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS last_name VARCHAR(100)");
      await pool!.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS country VARCHAR(100)");
      await pool!.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS town VARCHAR(100)");
      
      // Ensure user_id column exists on sales table to track customer purchases
      await pool!.query("ALTER TABLE sales ADD COLUMN IF NOT EXISTS user_id INTEGER");

      const checkTable = await pool!.query(
        "SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename = 'users'"
      );
      if (checkTable.rows.length === 0) {
        console.log('PostgreSQL tables missing. Auto-initializing from schema.sql...');
        const schemaPath = path.join(process.cwd(), 'schema.sql');
        if (fs.existsSync(schemaPath)) {
          const schemaSql = fs.readFileSync(schemaPath, 'utf8');
          await pool!.query(schemaSql);
          console.log('PostgreSQL database successfully initialized.');
        } else {
          console.error('schema.sql file not found at:', schemaPath);
        }
      }
    } catch (err) {
      console.error('Error auto-initializing PostgreSQL database:', err);
    }
  };

  dbInitPromise = initDb();
} else {
  console.warn(
    'PostgreSQL PGHOST environment variable is missing. Running in local mock mode.'
  );
}

interface MockState {
  users: any[];
  websites: any[];
  domains: any[];
  servers: any[];
  support_chats: any[];
  sales: any[];
  contact_inquiries: any[];
}

// Prevent mockDb from being recreated during hot reloading in Next.js dev mode
const globalForDb = globalThis as unknown as {
  mockDb: MockState;
};

const defaultMockDb: MockState = {
  users: [
    { id: 1, email: 'client@test.com', password_hash: '123456', company_name: 'Alpha Agency', role: 'client', plan: 'starter', first_name: 'Alpha', last_name: 'Client', status: 'active', country: 'Serbia', town: 'Novi Sad' },
    { id: 2, email: 'admin@test.com', password_hash: '123456', company_name: 'Test HQ', role: 'admin', plan: 'agency', first_name: 'Admin', last_name: 'User', status: 'active', country: 'Germany', town: 'Berlin' }
  ],
  contact_inquiries: [],
  websites: [
    {
      id: 1,
      user_id: 1,
      name: 'Aurora Hair Saloon',
      niche: 'hairdresser',
      pages_count: 1,
      subdomain: 'aurora-hair',
      custom_domain: 'aurorahair.com',
      html_content: '<h1>Welcome to Aurora Saloon</h1>',
      css_content: 'body { background: #111; color: #fff; }',
      js_content: 'console.log("aurora script loaded")',
      status: 'published',
      created_at: new Date()
    }
  ],
  domains: [
    { id: 1, user_id: 1, domain_name: 'aurorahair.com', ssl_status: 'active', ssl_expiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), registration_date: new Date() }
  ],
  servers: [
    { id: 1, user_id: 1, provider: 'nebula', instance_id: 'nb-78219', ip_address: '95.217.12.80', vps_plan: 'V1 Plan (2 vCPU, 4GB RAM)', status: 'running', created_at: new Date() },
    { id: 2, user_id: 1, provider: 'vortex', instance_id: 'vt-19032', ip_address: '178.238.225.104', vps_plan: 'V2 Plan (4 vCPU, 8GB RAM)', status: 'stopped', created_at: new Date() }
  ],
  support_chats: [
    { id: 1, session_id: 'visitor_session_1', sender: 'client', message: 'Hello! Do you have slots available for a haircut tomorrow?', created_at: new Date(Date.now() - 3600000 * 3) },
    { id: 2, session_id: 'visitor_session_1', sender: 'admin', message: 'Hi! Yes we do. Would 3:00 PM work for you?', created_at: new Date(Date.now() - 3600000 * 2.8) },
    { id: 3, session_id: 'visitor_session_1', sender: 'client', message: 'Perfect, book me in for that! Thank you.', created_at: new Date(Date.now() - 3600000 * 2.5) },
    { id: 4, session_id: 'visitor_session_2', sender: 'client', message: 'Do you offer a trade-in option for standard used vehicles?', created_at: new Date(Date.now() - 1200000) }
  ],
  sales: [
    { id: 1, amount: 29.00, item_type: 'builder_plan', created_at: new Date(Date.now() - 86400000 * 6) },
    { id: 2, amount: 8.99, item_type: 'domain', created_at: new Date(Date.now() - 86400000 * 5) },
    { id: 3, amount: 9.99, item_type: 'hosting', created_at: new Date(Date.now() - 86400000 * 4) },
    { id: 4, amount: 89.00, item_type: 'builder_plan', created_at: new Date(Date.now() - 86400000 * 3) },
    { id: 5, amount: 14.99, item_type: 'domain', created_at: new Date(Date.now() - 86400000 * 2) },
    { id: 6, amount: 18.99, item_type: 'hosting', created_at: new Date(Date.now() - 86400000 * 1) }
  ]
};

export const mockDb = globalForDb.mockDb || defaultMockDb;

if (process.env.NODE_ENV !== 'production') {
  globalForDb.mockDb = mockDb;
}

export async function query(text: string, params?: any[]) {
  if (pool) {
    if (dbInitPromise) {
      await dbInitPromise;
    }
    try {
      const res = await pool.query(text, params);
      return res;
    } catch (error) {
      console.error('Real DB Query Error:', error);
      throw error;
    }
  } else {
    const lowerText = text.toLowerCase().trim();
    
    if (lowerText.startsWith('select') && lowerText.includes('from websites')) {
      return { rows: mockDb.websites };
    }
    if (lowerText.startsWith('select') && lowerText.includes('from domains')) {
      return { rows: mockDb.domains };
    }
    if (lowerText.startsWith('select') && lowerText.includes('from servers')) {
      return { rows: mockDb.servers };
    }
    if (lowerText.startsWith('select') && lowerText.includes('from users')) {
      return { rows: mockDb.users };
    }
    if (lowerText.startsWith('select') && lowerText.includes('from support_chats')) {
      // If querying details for specific session
      if (params && params.length > 0) {
        const sessId = params[0];
        return { rows: mockDb.support_chats.filter(c => c.session_id === sessId).sort((a, b) => a.id - b.id) };
      }
      return { rows: mockDb.support_chats.sort((a, b) => a.id - b.id) };
    }
    if (lowerText.startsWith('select') && lowerText.includes('from sales')) {
      return { rows: mockDb.sales };
    }

    if (lowerText.startsWith('insert into websites')) {
      const newWebsite = {
        id: mockDb.websites.length + 1,
        user_id: params?.[0] || 1,
        name: params?.[1] || 'New Website',
        niche: params?.[2] || 'hairdresser',
        pages_count: params?.[3] || 1,
        subdomain: params?.[4] || `site-${Date.now()}`,
        custom_domain: params?.[5] || null,
        html_content: params?.[6] || '',
        css_content: params?.[7] || '',
        js_content: params?.[8] || '',
        status: params?.[9] || 'draft',
        created_at: new Date()
      };
      mockDb.websites.push(newWebsite);
      return { rows: [newWebsite] };
    }

    if (lowerText.startsWith('insert into domains')) {
      const newDomain = {
        id: mockDb.domains.length + 1,
        user_id: params?.[0] || 1,
        domain_name: params?.[1] || 'example.com',
        ssl_status: params?.[2] || 'pending',
        ssl_expiry: params?.[3] || null,
        registration_date: new Date()
      };
      mockDb.domains.push(newDomain);
      // Simulate charging billing sale record
      mockDb.sales.push({
        id: mockDb.sales.length + 1,
        amount: 12.00,
        item_type: 'domain',
        created_at: new Date()
      });
      return { rows: [newDomain] };
    }

    if (lowerText.startsWith('insert into servers')) {
      const newServer = {
        id: mockDb.servers.length + 1,
        user_id: params?.[0] || 1,
        provider: params?.[1] || 'nebula',
        instance_id: params?.[2] || `vps-${Date.now()}`,
        ip_address: params?.[3] || `185.190.${Math.floor(Math.random() * 254)}.${Math.floor(Math.random() * 254)}`,
        vps_plan: params?.[4] || 'Default Plan',
        status: params?.[5] || 'provisioning',
        created_at: new Date()
      };
      mockDb.servers.push(newServer);
      // Simulate charging billing sale record
      mockDb.sales.push({
        id: mockDb.sales.length + 1,
        amount: 9.99,
        item_type: 'hosting',
        created_at: new Date()
      });
      return { rows: [newServer] };
    }

    if (lowerText.startsWith('insert into support_chats')) {
      const newMsg = {
        id: mockDb.support_chats.length + 1,
        session_id: params?.[0] || 'visitor_session_1',
        sender: params?.[1] || 'client',
        message: params?.[2] || '',
        attachment: params?.[3] || null,
        created_at: new Date()
      };
      mockDb.support_chats.push(newMsg);
      return { rows: [newMsg] };
    }

    if (lowerText.startsWith('insert into users')) {
      const newUser = {
        id: mockDb.users.length + 1,
        email: params?.[0] || '',
        password_hash: params?.[1] || '',
        company_name: params?.[2] || '',
        role: 'client',
        plan: 'starter',
        first_name: params?.[3] || '',
        last_name: params?.[4] || '',
        country: params?.[5] || '',
        town: params?.[6] || '',
        status: 'active',
        created_at: new Date()
      };
      mockDb.users.push(newUser);
      return { rows: [newUser] };
    }

    if (lowerText.startsWith('update servers')) {
      const statusVal = params?.[0];
      const instVal = params?.[1];
      const srv = mockDb.servers.find(s => s.instance_id === instVal);
      if (srv) {
        srv.status = statusVal;
      }
      return { rows: [] };
    }

    return { rows: [] };
  }
}
