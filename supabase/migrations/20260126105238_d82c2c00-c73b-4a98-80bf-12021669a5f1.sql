-- Update hero section title for about page to English
UPDATE public.hero_sections 
SET title = 'Company Profile', 
    subtitle = 'BMJ Plant Store',
    description = 'Your trusted partner for quality landscape plants for property, government, and commercial projects across Indonesia.'
WHERE page_slug = 'about';

-- Update mandatory page title to English
UPDATE public.mandatory_pages 
SET title = 'About Us'
WHERE page_type = 'about-us';