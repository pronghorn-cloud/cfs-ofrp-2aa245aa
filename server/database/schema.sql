-- Drop existing tables if they exist
DROP TABLE IF EXISTS funding_request_documents CASCADE;
DROP TABLE IF EXISTS funding_requests CASCADE;
DROP TABLE IF EXISTS shelters CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Users table (for authentication)
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin', 'reviewer')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Shelters table
CREATE TABLE shelters (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  organization_name VARCHAR(255) NOT NULL,
  legal_name VARCHAR(255),
  registration_number VARCHAR(100),
  organization_type VARCHAR(50) NOT NULL CHECK (organization_type IN ('existing', 'new')),
  address_street VARCHAR(255) NOT NULL,
  address_city VARCHAR(100) NOT NULL,
  address_province VARCHAR(100) NOT NULL,
  address_postal_code VARCHAR(20) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(255) NOT NULL,
  website VARCHAR(255),
  executive_director VARCHAR(255),
  contact_person VARCHAR(255) NOT NULL,
  contact_phone VARCHAR(20) NOT NULL,
  contact_email VARCHAR(255) NOT NULL,
  year_established INTEGER,
  capacity INTEGER,
  services_offered TEXT[],
  is_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Funding Requests table
CREATE TABLE funding_requests (
  id SERIAL PRIMARY KEY,
  shelter_id INTEGER REFERENCES shelters(id) ON DELETE CASCADE,
  request_type VARCHAR(50) NOT NULL CHECK (request_type IN ('initial', 'additional')),
  funding_amount DECIMAL(12, 2) NOT NULL,
  project_title VARCHAR(255) NOT NULL,
  project_description TEXT NOT NULL,
  project_objectives TEXT NOT NULL,
  target_population TEXT NOT NULL,
  number_beneficiaries INTEGER,
  timeline_start DATE NOT NULL,
  timeline_end DATE NOT NULL,
  budget_breakdown JSONB NOT NULL,
  other_funding_sources JSONB,
  expected_outcomes TEXT NOT NULL,
  sustainability_plan TEXT,
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('draft', 'pending', 'under_review', 'approved', 'rejected', 'revision_requested')),
  submitted_at TIMESTAMP,
  reviewed_at TIMESTAMP,
  reviewed_by INTEGER REFERENCES users(id),
  reviewer_notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Funding Request Documents table
CREATE TABLE funding_request_documents (
  id SERIAL PRIMARY KEY,
  funding_request_id INTEGER REFERENCES funding_requests(id) ON DELETE CASCADE,
  document_type VARCHAR(100) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  file_size INTEGER,
  mime_type VARCHAR(100),
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better query performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_shelters_user_id ON shelters(user_id);
CREATE INDEX idx_shelters_organization_type ON shelters(organization_type);
CREATE INDEX idx_funding_requests_shelter_id ON funding_requests(shelter_id);
CREATE INDEX idx_funding_requests_status ON funding_requests(status);
CREATE INDEX idx_funding_request_documents_request_id ON funding_request_documents(funding_request_id);

-- Update timestamp function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_shelters_updated_at BEFORE UPDATE ON shelters
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_funding_requests_updated_at BEFORE UPDATE ON funding_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
