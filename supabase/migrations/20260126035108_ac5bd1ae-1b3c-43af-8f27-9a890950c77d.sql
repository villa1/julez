-- Insert comprehensive product categories into varieties table
INSERT INTO public.varieties (name, description) VALUES 
  ('Tanaman Proyek', 'Tanaman untuk proyek landscaping dan taman komersial'),
  ('Aquatic Plant', 'Tanaman air dan semi-akuatik untuk kolam dan akuarium'),
  ('Aroid', 'Famili Araceae termasuk Monstera, Philodendron, Anthurium'),
  ('Begonia', 'Berbagai jenis Begonia dengan daun dekoratif'),
  ('Bonsai', 'Tanaman bonsai dan prebonsai berbagai ukuran'),
  ('Flower', 'Tanaman berbunga hias'),
  ('Fruit', 'Tanaman buah produktif'),
  ('Herb', 'Tanaman herbal, rempah, dan bumbu dapur'),
  ('Hoya', 'Berbagai jenis Hoya dengan bunga wangi'),
  ('Jungle Plant', 'Tanaman tropis eksotis dari hutan hujan'),
  ('Ornamental Plant', 'Tanaman hias dekoratif untuk indoor dan outdoor'),
  ('Platycerium', 'Paku tanduk rusa berbagai varietas'),
  ('Sansevieria', 'Lidah mertua dengan berbagai pola dan ukuran')
ON CONFLICT DO NOTHING;