-- Clients & Users
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    company_name VARCHAR(255),
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    country VARCHAR(100),
    town VARCHAR(100),
    role VARCHAR(50) DEFAULT 'client',
    plan VARCHAR(50) DEFAULT 'starter',
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Websites Created inside the Builder
CREATE TABLE IF NOT EXISTS websites (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    niche VARCHAR(100) NOT NULL, -- 'hairdresser', 'car_dealership', 'restaurant', 'blog'
    pages_count INT DEFAULT 1,
    subdomain VARCHAR(100) UNIQUE NOT NULL,
    custom_domain VARCHAR(255) UNIQUE,
    html_content TEXT, -- Generated full HTML code
    css_content TEXT,  -- Generated custom styling
    js_content TEXT,   -- Generated interactive scripts
    status VARCHAR(50) DEFAULT 'draft', -- 'draft', 'published'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Purchased Domains & SSL
CREATE TABLE IF NOT EXISTS domains (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    domain_name VARCHAR(255) UNIQUE NOT NULL,
    ssl_status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'active', 'expired'
    ssl_expiry TIMESTAMP,
    registration_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- VPS Server Instances (Whitelabel Cloud VPS)
CREATE TABLE IF NOT EXISTS servers (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    provider VARCHAR(50) NOT NULL, -- 'nebula', 'vortex'
    instance_id VARCHAR(100) NOT NULL,
    ip_address VARCHAR(45),
    vps_plan VARCHAR(100),
    status VARCHAR(50) DEFAULT 'provisioning', -- 'provisioning', 'running', 'stopped'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Support chats database between Client visitors and Admin
CREATE TABLE IF NOT EXISTS support_chats (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(100) NOT NULL, -- Unique ID per visitor session
    sender VARCHAR(50) NOT NULL, -- 'client', 'admin'
    message TEXT NOT NULL,
    attachment TEXT, -- Base64 encoded file payload
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sales statistics table
CREATE TABLE IF NOT EXISTS sales (
    id SERIAL PRIMARY KEY,
    amount DECIMAL(10,2) NOT NULL,
    item_type VARCHAR(100) NOT NULL, -- 'domain', 'hosting', 'builder_plan'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed Default Users
INSERT INTO users (email, password_hash, company_name, role, plan, first_name, last_name, country, town) 
VALUES 
('admin@test.com', '123456', 'Test HQ', 'admin', 'agency', 'Admin', 'User', 'Germany', 'Berlin'),
('client@test.com', '123456', 'Alpha Agency', 'client', 'starter', 'Alpha', 'Client', 'Serbia', 'Novi Sad')
ON CONFLICT (email) DO NOTHING;
