CREATE TABLE IF NOT EXISTS shopify_customers (
    shopify_id BIGINT PRIMARY KEY,       -- The unique ID from Shopify
    email TEXT UNIQUE NOT NULL,          -- User's email
    first_name TEXT,                     -- User's first name
    last_name TEXT,                      -- User's last name
    credits INTEGER DEFAULT 0,           -- Optional: To track tattoo generation credits
    is_active BOOLEAN DEFAULT TRUE,      -- To track if they are a valid user
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
