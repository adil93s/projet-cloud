package fr.efrei.billetterie.catalog.web;

import fr.efrei.billetterie.catalog.event.Event;
import fr.efrei.billetterie.catalog.event.EventCategory;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record EventResponse(
        long id,
        String title,
        String description,
        EventCategory category,
        String venue,
        String city,
        OffsetDateTime startsAt,
        BigDecimal price,
        int capacity,
        int availableSeats,
        String imageUrl,
        boolean soldOut) {

    public static EventResponse from(Event e) {
        return new EventResponse(e.getId(), e.getTitle(), e.getDescription(), e.getCategory(), e.getVenue(),
                e.getCity(), e.getStartsAt(), e.getPrice(), e.getCapacity(), e.getAvailableSeats(),
                e.getImageUrl(), e.getAvailableSeats() == 0);
    }
}
