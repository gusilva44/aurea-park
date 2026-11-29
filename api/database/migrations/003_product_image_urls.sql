ALTER TABLE products ADD COLUMN image_url VARCHAR(500) NULL AFTER image_mime_type;

UPDATE products
SET image_url = CASE name
  WHEN 'Garrafa reutilizável' THEN 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80'
  WHEN 'Camiseta Aurea Park' THEN 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80'
  WHEN 'Lanche do parque' THEN 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80'
  WHEN 'Suco natural' THEN 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&w=900&q=80'
  ELSE image_url
END
WHERE image_url IS NULL;
