package fr.efrei.billetterie.booking.catalog;

import java.math.BigDecimal;
import java.time.Instant;

/** Vue locale d'un événement renvoyée par le catalogue lors d'une réservation. */
public record ReservedEvent(long id, String title, String venue, Instant startsAt, BigDecimal unitPrice,
                            int availableSeats) {
}
