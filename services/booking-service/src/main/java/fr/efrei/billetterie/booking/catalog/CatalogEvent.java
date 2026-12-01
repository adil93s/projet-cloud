package fr.efrei.billetterie.booking.catalog;

import java.time.Instant;

/** Vue d'un événement telle que renvoyée par catalog-service. */
public record CatalogEvent(
        long id,
        String title,
        String venue,
        String city,
        Instant startsAt,
        long priceCents,
        int availableSeats) {
}
