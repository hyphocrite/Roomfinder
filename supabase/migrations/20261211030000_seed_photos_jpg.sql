-- The sample photos changed from illustrated SVGs to JPG photos (public/seed/*.jpg), and the SVG
-- files were removed. Point databases seeded before that change at the new files.
update public.boarding_house_images
set path = regexp_replace(path, '\.svg$', '.jpg')
where path ~ '^/seed/[a-z0-9-]+-[0-9]\.svg$';
