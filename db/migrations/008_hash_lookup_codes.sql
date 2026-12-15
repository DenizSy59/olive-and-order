-- A lookup code works like a password for one order, so the database keeps only its
-- SHA-256 hash. The app hashes what the customer types and compares the two hashes.
ALTER TABLE orders RENAME COLUMN lookup_code TO lookup_code_hash;

UPDATE orders
SET lookup_code_hash = encode(sha256(convert_to(upper(lookup_code_hash), 'UTF8')), 'hex');
