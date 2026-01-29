-- Create exchanges table for admin configuration
CREATE TABLE IF NOT EXISTS exchanges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    logo_url TEXT,
    rebate_rate DECIMAL(5,2) NOT NULL DEFAULT 20.00, -- Platform rebate rate %
    min_deposit DECIMAL(10,2) DEFAULT 0,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'coming_soon', 'inactive')),
    referral_link TEXT,
    api_supported BOOLEAN DEFAULT false,
    description TEXT,
    features JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE exchanges ENABLE ROW LEVEL SECURITY;

-- Public can read active exchanges
CREATE POLICY "Anyone can view active exchanges" ON exchanges
    FOR SELECT USING (status = 'active' OR status = 'coming_soon');

-- Only admin (via service role) can modify
CREATE POLICY "Service role can manage exchanges" ON exchanges
    FOR ALL USING (auth.role() = 'service_role');

-- Insert default exchanges
INSERT INTO exchanges (slug, name, rebate_rate, status, api_supported, description, features) VALUES
    ('binance', 'Binance', 20.00, 'active', true, 'World''s largest crypto exchange', '["Spot Trading", "Futures", "Margin", "Staking"]'::jsonb),
    ('okx', 'OKX', 25.00, 'active', true, 'Leading global crypto exchange', '["Spot Trading", "Derivatives", "DeFi", "NFT"]'::jsonb),
    ('bybit', 'Bybit', 30.00, 'active', true, 'Fast-growing derivatives platform', '["Spot Trading", "Perpetual", "Options", "Copy Trading"]'::jsonb),
    ('bitget', 'Bitget', 35.00, 'coming_soon', false, 'Social trading platform', '["Copy Trading", "Spot", "Futures"]'::jsonb),
    ('gate', 'Gate.io', 25.00, 'coming_soon', false, 'Diverse altcoin selection', '["Spot Trading", "Margin", "Lending"]'::jsonb),
    ('kucoin', 'KuCoin', 25.00, 'coming_soon', false, 'The people''s exchange', '["Spot Trading", "Futures", "Lending", "Staking"]'::jsonb)
ON CONFLICT (slug) DO NOTHING;

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_exchanges_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for updated_at
DROP TRIGGER IF EXISTS exchanges_updated_at ON exchanges;
CREATE TRIGGER exchanges_updated_at
    BEFORE UPDATE ON exchanges
    FOR EACH ROW
    EXECUTE FUNCTION update_exchanges_updated_at();
