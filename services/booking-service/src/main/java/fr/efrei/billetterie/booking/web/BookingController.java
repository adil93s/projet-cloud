package fr.efrei.billetterie.booking.web;

import fr.efrei.billetterie.booking.booking.BookingService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.net.URI;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/bookings")
@Validated
public class BookingController {

    private final BookingService service;

    public BookingController(BookingService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<BookingResponse> create(@Valid @RequestBody CreateBookingRequest request) {
        BookingResponse booking = BookingResponse.from(service.book(request.eventId(), request.customerName(),
                request.customerEmail(), request.quantity()));
        return ResponseEntity.created(URI.create("/api/bookings/" + booking.reference())).body(booking);
    }

    @GetMapping
    public List<BookingResponse> list(@RequestParam @NotBlank @Email String email) {
        return service.listFor(email).stream().map(BookingResponse::from).toList();
    }

    @GetMapping("/{reference}")
    public BookingResponse get(@PathVariable String reference) {
        return BookingResponse.from(service.get(reference));
    }

    @PostMapping("/{reference}/cancel")
    public BookingResponse cancel(@PathVariable String reference) {
        return BookingResponse.from(service.cancel(reference));
    }
}
