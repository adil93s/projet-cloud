-- Jeu de données de démonstration (dates relatives à la date de migration)
INSERT INTO events (title, description, category, venue, city, starts_at, price, capacity, available_seats) VALUES
('Nuit Électro au Zénith', 'Line-up électro de quatre heures, scénographie lumière immersive.', 'CONCERT', 'Zénith de Paris', 'Paris', CURRENT_TIMESTAMP + INTERVAL '40' DAY, 49.00, 6000, 6000),
('Le Malade imaginaire', 'La pièce de Molière revisitée par une troupe contemporaine.', 'THEATRE', 'Théâtre de la Ville', 'Paris', CURRENT_TIMESTAMP + INTERVAL '50' DAY, 32.50, 450, 450),
('PSG – OM', 'Le classique de Ligue 1.', 'SPORT', 'Parc des Princes', 'Paris', CURRENT_TIMESTAMP + INTERVAL '60' DAY, 85.00, 48000, 48000),
('Festival Lumières d''Été', 'Trois scènes, trente artistes, un week-end au bord du Rhône.', 'FESTIVAL', 'Parc de Gerland', 'Lyon', CURRENT_TIMESTAMP + INTERVAL '120' DAY, 119.00, 15000, 15000),
('Cloud Native Day', 'Conférences Kubernetes, service mesh et plateformes internes.', 'CONFERENCE', 'Campus EFREI', 'Villejuif', CURRENT_TIMESTAMP + INTERVAL '30' DAY, 0.00, 300, 300),
('Jazz à la Cité', 'Quartet acoustique, soirée intimiste. Dernières places !', 'CONCERT', 'Cité de la Musique', 'Paris', CURRENT_TIMESTAMP + INTERVAL '25' DAY, 28.00, 12, 12),
('Stand-up : Nouvelle Scène', 'Cinq humoristes, une soirée.', 'THEATRE', 'Le Point Virgule', 'Paris', CURRENT_TIMESTAMP + INTERVAL '35' DAY, 22.00, 120, 120),
('Marathon de Bordeaux', 'Dossard et accès village coureurs.', 'SPORT', 'Place des Quinconces', 'Bordeaux', CURRENT_TIMESTAMP + INTERVAL '90' DAY, 65.00, 8000, 8000);
