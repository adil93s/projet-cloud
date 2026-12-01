-- Jeu de données de démonstration (dates relatives pour rester dans le futur)
INSERT INTO events (title, description, category, venue, city, starts_at, price, capacity, available_seats, image_url, version) VALUES
('Nuit Électro au Zénith', 'Line-up électro de quatre heures, scénographie lumière immersive.', 'CONCERT', 'Zénith de Paris', 'Paris', DATEADD('DAY', 12, CURRENT_TIMESTAMP), 49.00, 6000, 6000, NULL, 0),
('Le Malade imaginaire', 'La pièce de Molière revisitée par une troupe contemporaine.', 'THEATRE', 'Théâtre de la Ville', 'Paris', DATEADD('DAY', 20, CURRENT_TIMESTAMP), 32.50, 450, 450, NULL, 0),
('PSG – OM', 'Le classique de Ligue 1.', 'SPORT', 'Parc des Princes', 'Paris', DATEADD('DAY', 27, CURRENT_TIMESTAMP), 85.00, 48000, 48000, NULL, 0),
('Festival Lumières d''Été', 'Trois scènes, trente artistes, un week-end au bord du Rhône.', 'FESTIVAL', 'Parc de Gerland', 'Lyon', DATEADD('DAY', 45, CURRENT_TIMESTAMP), 119.00, 15000, 15000, NULL, 0),
('Cloud Native Day', 'Conférences Kubernetes, service mesh et plateformes internes.', 'CONFERENCE', 'Campus EFREI', 'Villejuif', DATEADD('DAY', 8, CURRENT_TIMESTAMP), 0.00, 300, 300, NULL, 0),
('Jazz à la Cité', 'Quartet acoustique, soirée intimiste.', 'CONCERT', 'Cité de la Musique', 'Paris', DATEADD('DAY', 5, CURRENT_TIMESTAMP), 28.00, 12, 12, NULL, 0);
