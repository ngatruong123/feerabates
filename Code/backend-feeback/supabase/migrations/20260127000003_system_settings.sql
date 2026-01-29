-- Create system_settings table for platform configuration
CREATE TABLE IF NOT EXISTS system_settings (
    key VARCHAR(100) PRIMARY KEY,
    value JSONB NOT NULL,
    description TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    updated_by UUID REFERENCES auth.users(id)
);

-- Enable RLS
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

-- Anyone can read settings (needed for frontend)
CREATE POLICY "Anyone can read settings" ON system_settings
    FOR SELECT USING (true);

-- Full access for service role
CREATE POLICY "Service role can manage settings" ON system_settings
    FOR ALL USING (true) WITH CHECK (true);

-- Insert default settings
INSERT INTO system_settings (key, value, description) VALUES
    ('withdrawal_limits', '{"min": 10, "max": 1000, "fee": 1}'::jsonb, 'Withdrawal min/max amounts and fee'),
    ('platform_fee', '{"percent": 5}'::jsonb, 'Platform fee percentage'),
    ('access_control', '{"enable_signups": true, "maintenance_mode": false}'::jsonb, 'Platform access settings'),
    ('referral_bonus', '{"percent": 10, "enabled": true}'::jsonb, 'Referral bonus settings'),
    ('notification_settings', '{"email_on_withdrawal": true, "email_on_new_user": true}'::jsonb, 'Email notification settings')
ON CONFLICT (key) DO NOTHING;

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION update_settings_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER settings_updated_at
    BEFORE UPDATE ON system_settings
    FOR EACH ROW
    EXECUTE FUNCTION update_settings_timestamp();
