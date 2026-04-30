-- Update product categories to match the new three-category structure
-- Run this in the Supabase SQL editor at: supabase.com → your project → SQL Editor

UPDATE products SET category = 'לחמים וחלות' WHERE category = 'לחמים';
UPDATE products SET category = 'עוגות ראווה'  WHERE category = 'עוגות';
UPDATE products SET category = 'מאפים'        WHERE category = 'עוגיות';
-- 'מאפים' already has the correct name — no change needed
