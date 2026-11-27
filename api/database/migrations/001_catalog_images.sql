ALTER TABLE products
  ADD COLUMN image_data LONGBLOB NULL,
  ADD COLUMN image_mime_type VARCHAR(100) NULL;

ALTER TABLE attractions
  ADD COLUMN image_data LONGBLOB NULL,
  ADD COLUMN image_mime_type VARCHAR(100) NULL,
  ADD COLUMN description TEXT NULL;
