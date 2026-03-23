export const createListingsTable = `
  CREATE TABLE IF NOT EXISTS listings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ebay_listing_id TEXT NOT NULL,
    ebay_listing_url TEXT NOT NULL,
    title TEXT NOT NULL,
    price REAL NOT NULL,
    category TEXT,
    condition TEXT,
    image_base64 TEXT,
    listed_at TEXT NOT NULL,
    status TEXT DEFAULT 'active'
  )
`;

export const createEbayTokensTable = `
  CREATE TABLE IF NOT EXISTS ebay_tokens (
    id INTEGER PRIMARY KEY,
    access_token TEXT NOT NULL,
    refresh_token TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )
`;
