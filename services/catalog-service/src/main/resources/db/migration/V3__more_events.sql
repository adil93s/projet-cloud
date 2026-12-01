-- Programme plus fourni pour la démo, avec un événement presque complet et un complet.
insert into events (title, description, category, venue, city, starts_at, price_cents, total_seats, available_seats, image_url) values
('Quartet au sous-sol', 'Jazz club de soixante places, deux sets, contrebasse et saxophone ténor au plus près du public.', 'CONCERT', 'Le Duc des Lombards', 'Paris', timestamp with time zone '2027-01-15 21:00:00+01', 2800, 60, 7, 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1600'),
('Mahler, Symphonie n° 5', 'Cent musiciens sur scène pour l''Adagietto le plus célèbre du répertoire.', 'CONCERT', 'Philharmonie de Paris', 'Paris', timestamp with time zone '2027-01-22 20:00:00+01', 5500, 2400, 2400, 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=1600'),
('Nuit Hip-Hop', 'Plateau de six rappeurs de la scène marseillaise, DJ set jusqu''à l''aube.', 'CONCERT', 'Le Dôme', 'Marseille', timestamp with time zone '2027-02-06 20:30:00+01', 3900, 8500, 0, 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1600'),
('Lyon – Saint-Étienne', 'Le derby du Rhône, en tribune latérale ou en virage.', 'SPORT', 'Groupama Stadium', 'Décines', timestamp with time zone '2027-02-28 21:00:00+01', 3500, 59000, 59000, 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=1600'),
('Sommet Data & IA', 'Une journée de retours d''expérience : MLOps, plateformes de données et IA en production.', 'CONFERENCE', 'Station F', 'Paris', timestamp with time zone '2027-03-09 09:30:00+01', 4900, 800, 800, 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=1600'),
('Le Lac des cygnes', 'Ballet en quatre actes sur la partition de Tchaïkovski.', 'THEATRE', 'Opéra Bastille', 'Paris', timestamp with time zone '2027-03-19 19:30:00+01', 9000, 2700, 2700, 'https://images.unsplash.com/photo-1518834107812-67b0b7c58434?w=1600'),
('Marathon de nuit', '42,195 km le long des quais, départ à la tombée du jour.', 'SPORT', 'Quais de Garonne', 'Bordeaux', timestamp with time zone '2027-04-24 20:00:00+02', 6500, 12000, 12000, 'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?w=1600'),
('Festival Ondes Courtes', 'Trois scènes en bord de Loire, pop, électro et musiques du monde.', 'FESTIVAL', 'Île de Nantes', 'Nantes', timestamp with time zone '2027-07-08 17:00:00+02', 6900, 15000, 15000, 'https://images.unsplash.com/photo-1506157786151-b8491531f063?w=1600');

-- Visuels des premiers événements en plus grande taille (hero plein écran)
update events set image_url = replace(image_url, 'w=1200', 'w=1600');
