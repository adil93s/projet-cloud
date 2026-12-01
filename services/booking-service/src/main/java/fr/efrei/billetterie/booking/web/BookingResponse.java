package fr.efrei.billetterie.booking.web;

import fr.efrei.billetterie.booking.booking.Booking;
import fr.efrei.billetterie.booking.booking.BookingStatus;
import java.time.Instant;

public record BookingResponse(
        String reference,
        long eventId,
        String eventTitle,
        String eventVenue,
        String eventCity,
        Instant eventStartsAt,
        String customerName,
        String customerEmail,
        int quantity,
        long unitPriceCents,
        long totalCents,
        BookingStatus status,
        Instant createdAt,
        Instant cancelledAt) {

    static BookingResponse from(Booking b) {
        return new BookingResponse(b.getReference(), b.getEventId(), b.getEventTitle(), b.getEventVenue(),
                b.getEventCity(), b.getEventStartsAt(), b.getCustomerName(), b.getCustomerEmail(),
                b.getQuantity(), b.getUnitPriceCents(), b.getTotalCents(), b.getStatus(),
                b.getCreatedAt(), b.getCancelledAt());
    }
}
