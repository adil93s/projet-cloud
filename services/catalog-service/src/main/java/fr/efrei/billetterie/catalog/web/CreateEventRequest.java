package fr.efrei.billetterie.catalog.web;

import fr.efrei.billetterie.catalog.event.Event;
import fr.efrei.billetterie.catalog.event.EventCategory;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record CreateEventRequest(
        @NotBlank @Size(max = 255) String title,
        @Size(max = 1000) String description,
        @NotNull EventCategory category,
        @NotBlank String venue,
        @NotBlank String city,
        @NotNull @Future OffsetDateTime startsAt,
        @NotNull @DecimalMin("0.00") BigDecimal price,
        @Min(1) @Max(100_000) int capacity,
        @Size(max = 255) String imageUrl) {

    Event toEvent() {
        return new Event(title, description, category, venue, city, startsAt, price, capacity, imageUrl);
    }
}
