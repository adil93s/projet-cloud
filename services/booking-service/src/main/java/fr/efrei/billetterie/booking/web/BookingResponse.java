package fr.efrei.billetterie.booking.web;

import fr.efrei.billetterie.booking.booking.Booking;
import fr.efrei.billetterie.booking.booking.BookingStatus;

import java.math.BigDecimal;
import java.time.Instant;

public record BookingResponse(
        String reference,
        long eventId,
        String eventTitle,
        String eventVenue,
        Instant eventStartsAt,
        String customerName,
        String customerEmail,
        int quantity,
        BigDecimal unitPrice,
        BigDecimal totalPrice,
        BookingStatus status,
        Instant createdAt) {

    public static BookingResponse from(Booking b) {
        return new BookingResponse(b.getReference(), b.getEventId(), b.getEventTitle(), b.getEventVenue(),
                b.getEventStartsAt(), b.getCustomerName(), b.getCustomerEmail(), b.getQuantity(),
                b.getUnitPrice(), b.getTotalPrice(), b.getStatus(), b.getCreatedAt());
    }
}
