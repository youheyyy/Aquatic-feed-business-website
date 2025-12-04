-- Create password_reset_otps table
-- This table stores OTP codes for password reset functionality

CREATE TABLE IF NOT EXISTS password_reset_otps (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    otp VARCHAR(6) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    is_used BOOLEAN DEFAULT FALSE,
    
    -- Index for faster lookups
    INDEX idx_email_otp (email, otp),
    INDEX idx_expires_at (expires_at)
);

-- Add comment to table
COMMENT ON TABLE password_reset_otps IS 'Stores OTP codes for password reset with expiration tracking';
COMMENT ON COLUMN password_reset_otps.email IS 'User email address requesting password reset';
COMMENT ON COLUMN password_reset_otps.otp IS '6-digit OTP code';
COMMENT ON COLUMN password_reset_otps.expires_at IS 'Expiration timestamp (10 minutes from creation)';
COMMENT ON COLUMN password_reset_otps.is_used IS 'Flag to prevent OTP reuse';
