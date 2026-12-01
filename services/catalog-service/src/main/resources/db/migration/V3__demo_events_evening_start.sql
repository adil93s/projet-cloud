-- Les événements de démonstration commencent à 20 h (heure de Paris, UTC+1 en hiver)
-- plutôt qu'à l'heure à laquelle la migration V2 a été exécutée.
UPDATE events SET starts_at = DATE_TRUNC('DAY', starts_at) + INTERVAL '19' HOUR;
