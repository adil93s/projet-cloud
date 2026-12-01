package fr.efrei.billetterie.booking.web;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record CreateBookingRequest(
        @Positive long eventId,
        @Min(1) @Max(10) int quantity,
        @NotBlank @Size(max = 120) String customerName,
        @NotBlank @Email @Size(max = 180) String customerEmail) {
}
