-- Insert additional watermark settings
INSERT INTO site_settings (setting_key, setting_value, setting_type, description)
VALUES 
  ('watermark_position', '"bottom-right"', 'select', 'Posisi watermark pada gambar (bottom-right, bottom-left, center, top-right, top-left)'),
  ('watermark_size', '"medium"', 'select', 'Ukuran teks watermark (small, medium, large)'),
  ('watermark_diagonal_opacity', '0.15', 'number', 'Tingkat transparansi watermark diagonal (0-1)')
ON CONFLICT (setting_key) DO NOTHING;