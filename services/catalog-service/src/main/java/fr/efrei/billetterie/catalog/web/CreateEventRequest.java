package fr.efrei.billetterie.catalog.web;

import fr.efrei.billetterie.catalog.event.Category;
import fr.efrei.billetterie.catalog.event.Event;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.time.OffsetDateTime;

public record CreateEventRequest(
        @NotBlank @Size(max = 255) String title,
        @Size(max = 2000) String description,
        @NotNull Category category,
        @NotBlank String venue,
        @NotBlank String city,
        @NotNull @Future OffsetDateTime startsAt,
        @NotNull @PositiveOrZero Long priceCents,
        @NotNull @Min(1) Integer totalSeats,
        String imageUrl) {

    Event toEvent() {
        return new Event(title, description, category, venue, city, startsAt, priceCents, totalSeats, imageUrl);
    }
}
