-- TaTTTy Control Room Database Schema
-- Widgets registry: tracks every embedded widget across subdomains
CREATE TABLE IF NOT EXISTS widgets (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  subdomain TEXT NOT NULL,
  description TEXT,
  widget_type TEXT NOT NULL DEFAULT 'generator',
  status TEXT NOT NULL DEFAULT 'active',
  shopify_page_handle TEXT,
  config JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Generations: tracks every AI generation across all widgets
CREATE TABLE IF NOT EXISTS generations (
  id SERIAL PRIMARY KEY,
  widget_id INTEGER REFERENCES widgets(id) ON DELETE CASCADE,
  prompt TEXT,
  style TEXT,
  image_url TEXT,
  status TEXT NOT NULL DEFAULT 'completed',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Widget analytics: daily aggregated stats per widget
CREATE TABLE IF NOT EXISTS widget_analytics (
  id SERIAL PRIMARY KEY,
  widget_id INTEGER REFERENCES widgets(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  views INTEGER DEFAULT 0,
  generations INTEGER DEFAULT 0,
  errors INTEGER DEFAULT 0,
  avg_response_ms INTEGER DEFAULT 0,
  UNIQUE(widget_id, date)
);

-- Shopify sync log: tracks syncs with Shopify store
CREATE TABLE IF NOT EXISTS shopify_sync_log (
  id SERIAL PRIMARY KEY,
  sync_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  items_synced INTEGER DEFAULT 0,
  error_message TEXT,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- Content gallery: stores generated images for the gallery/showroom
CREATE TABLE IF NOT EXISTS gallery_items (
  id SERIAL PRIMARY KEY,
  title TEXT,
  image_url TEXT NOT NULL,
  thumbnail_url TEXT,
  widget_id INTEGER REFERENCES widgets(id) ON DELETE SET NULL,
  tags TEXT[] DEFAULT '{}',
  is_featured BOOLEAN DEFAULT FALSE,
  is_public BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- System settings: key-value config store
CREATE TABLE IF NOT EXISTS system_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed default widgets
INSERT INTO widgets (name, slug, subdomain, description, widget_type, shopify_page_handle) VALUES
  ('TaTTTy Magic', 'tattty-magic', 'ops.tattty.com', 'AI tattoo generator with style categories', 'generator', 'tattty-magic'),
  ('Cover & Extend', 'cover-extend', 'widget.tattty.com', 'Cover-up and extension tattoo tool', 'generator', 'cover-extend'),
  ('Font Generator', 'font-gen', 'fonts.tattty.com', 'Custom tattoo font generator', 'font-generator', 'font-gen'),
  ('Graffiti Wall', 'graffiti', 'graffiti.tattty.com', 'Graffiti style text generator', 'generator', 'graffiti'),
  ('Inspirations', 'inspirations', 'gallery.tattty.com', 'Tattoo inspiration gallery', 'gallery', 'inspirations')
ON CONFLICT (slug) DO NOTHING;

-- Seed default system settings
INSERT INTO system_settings (key, value) VALUES
  ('shopify_sync_enabled', '"true"'),
  ('auto_gallery_publish', '"true"'),
  ('max_generations_per_day', '500'),
  ('widget_global_status', '"active"')
ON CONFLICT (key) DO NOTHING;
