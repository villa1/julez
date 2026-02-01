-- Insert watermark settings into site_settings
INSERT INTO site_settings (setting_key, setting_value, setting_type, description)
VALUES 
  ('watermark_text', '"Indo Cipanas Flora"', 'text', 'Teks watermark yang ditampilkan pada gambar yang diunduh'),
  ('watermark_quality', '"high"', 'select', 'Kualitas ekspor gambar berwatermark (low, medium, high)'),
  ('watermark_opacity', '0.7', 'number', 'Tingkat transparansi watermark utama (0-1)'),
  ('watermark_diagonal_enabled', 'true', 'boolean', 'Tampilkan watermark diagonal di tengah gambar')
ON CONFLICT (setting_key) DO NOTHING;