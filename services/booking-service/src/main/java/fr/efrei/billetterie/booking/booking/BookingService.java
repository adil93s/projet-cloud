package fr.efrei.billetterie.booking.booking;

import fr.efrei.billetterie.booking.catalog.CatalogClient;
import fr.efrei.billetterie.booking.catalog.ReservedEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Clock;
import java.time.Instant;
import java.util.List;

@Service
public class BookingService {

    private static final Logger log = LoggerFactory.getLogger(BookingService.class);
    private static final String ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sans 0/O ni 1/I
    private static final SecureRandom RANDOM = new SecureRandom();

    private final BookingRepository repository;
    private final CatalogClient catalog;
    private final Clock clock;

    public BookingService(BookingRepository repository, CatalogClient catalog, Clock clock) {
        this.repository = repository;
        this.catalog = catalog;
        this.clock = clock;
    }

    /**
     * Réserve les places auprès du catalogue (gRPC) puis enregistre le billet.
     * Si l'enregistrement échoue, les places sont rendues (compensation) pour ne pas
     * laisser de places bloquées sans réservation.
     */
    public Booking book(long eventId, int quantity, String customerName, String customerEmail) {
        String reference = newReference();
        ReservedEvent event = catalog.reserveSeats(eventId, quantity, reference);
        try {
            Booking booking = new Booking(reference, event.id(), event.title(), event.venue(), event.startsAt(),
                    customerName.trim(), customerEmail.trim().toLowerCase(), quantity, event.unitPrice(),
                    Instant.now(clock));
            return repository.save(booking);
        } catch (RuntimeException ex) {
            log.error("Échec d'enregistrement de {}, compensation : libération des places", reference, ex);
            catalog.releaseSeats(eventId, quantity, reference);
            throw ex;
        }
    }

    @Transactional
    public Booking cancel(String reference) {
        Booking booking = get(reference);
        booking.cancel();
        catalog.releaseSeats(booking.getEventId(), booking.getQuantity(), reference);
        return booking;
    }

    @Transactional(readOnly = true)
    public Booking get(String reference) {
        return repository.findByReference(reference.toUpperCase())
                .orElseThrow(() -> new BookingNotFoundException(reference));
    }

    @Transactional(readOnly = true)
    public List<Booking> findByEmail(String email) {
        return repository.findByCustomerEmailOrderByCreatedAtDesc(email.trim().toLowerCase());
    }

    static String newReference() {
        StringBuilder sb = new StringBuilder("BK-");
        for (int i = 0; i < 8; i++) {
            sb.append(ALPHABET.charAt(RANDOM.nextInt(ALPHABET.length())));
        }
        return sb.toString();
    }
}
