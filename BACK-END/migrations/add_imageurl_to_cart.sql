-- Migration: Add imageurl column to cart table
-- Date: 2025-11-29

ALTER TABLE cart ADD COLUMN IF NOT EXISTS imageurl VARCHAR(500);

-- Add comment
COMMENT ON COLUMN cart.imageurl IS 'URL of product image at the time of adding to cart';
