package fr.efrei.billetterie.catalog.web;

import fr.efrei.billetterie.catalog.event.Category;
import fr.efrei.billetterie.catalog.event.Event;
import java.time.OffsetDateTime;

public record EventResponse(
        long id,
        String title,
        String description,
        Category category,
        String venue,
        String city,
        OffsetDateTime startsAt,
        long priceCents,
        int totalSeats,
        int availableSeats,
        String imageUrl) {

    static EventResponse from(Event e) {
        return new EventResponse(e.getId(), e.getTitle(), e.getDescription(), e.getCategory(),
                e.getVenue(), e.getCity(), e.getStartsAt(), e.getPriceCents(),
                e.getTotalSeats(), e.getAvailableSeats(), e.getImageUrl());
    }
}
