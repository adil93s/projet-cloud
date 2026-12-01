package fr.efrei.billetterie.booking.web;

import fr.efrei.billetterie.booking.booking.BookingService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.util.List;

@Validated
@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService service;

    public BookingController(BookingService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<BookingResponse> create(@Valid @RequestBody CreateBookingRequest request) {
        BookingResponse booking = BookingResponse.from(service.book(request.eventId(), request.quantity(),
                request.customerName(), request.customerEmail()));
        var location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{reference}").buildAndExpand(booking.reference()).toUri();
        return ResponseEntity.created(location).body(booking);
    }

    /** "Mes billets" : réservations associées à une adresse e-mail. */
    @GetMapping
    public List<BookingResponse> byEmail(@RequestParam @Email String email) {
        return service.findByEmail(email).stream().map(BookingResponse::from).toList();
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
