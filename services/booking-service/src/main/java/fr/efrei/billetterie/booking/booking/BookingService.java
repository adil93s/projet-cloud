package fr.efrei.billetterie.booking.booking;

import fr.efrei.billetterie.booking.catalog.CatalogClient;
import fr.efrei.billetterie.booking.catalog.CatalogEvent;
import java.security.SecureRandom;
import java.util.List;
import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookingService {

    private static final Logger log = LoggerFactory.getLogger(BookingService.class);
    // Sans 0/O ni 1/I pour qu'une référence se lise sans ambiguïté.
    private static final char[] ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789".toCharArray();
    private static final SecureRandom RANDOM = new SecureRandom();

    private final BookingRepository bookings;
    private final CatalogClient catalog;

    public BookingService(BookingRepository bookings, CatalogClient catalog) {
        this.bookings = bookings;
        this.catalog = catalog;
    }

    /**
     * Réserve d'abord les places dans le catalogue (gRPC), puis enregistre le billet.
     * Si l'enregistrement échoue, les places sont rendues (compensation).
     */
    public Booking book(long eventId, String customerName, String customerEmail, int quantity) {
        CatalogEvent event = catalog.reserveSeats(eventId, quantity);
        try {
            return bookings.save(new Booking(newReference(), event, customerName.trim(),
                    normalizeEmail(customerEmail), quantity));
        } catch (RuntimeException e) {
            log.warn("Enregistrement de la réservation impossible, on rend {} place(s) à l'événement {}",
                    quantity, eventId, e);
            try {
                catalog.releaseSeats(eventId, quantity);
            } catch (RuntimeException releaseError) {
                e.addSuppressed(releaseError);
            }
            throw e;
        }
    }

    @Transactional(readOnly = true)
    public Booking get(String reference) {
        return bookings.findByReference(reference.toUpperCase(Locale.ROOT))
                .orElseThrow(() -> new BookingNotFoundException(reference));
    }

    @Transactional(readOnly = true)
    public List<Booking> listFor(String customerEmail) {
        return bookings.findByCustomerEmailOrderByCreatedAtDesc(normalizeEmail(customerEmail));
    }

    /** Annule le billet et rend les places au catalogue. Sans effet s'il est déjà annulé. */
    @Transactional
    public Booking cancel(String reference) {
        Booking booking = get(reference);
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            return booking;
        }
        catalog.releaseSeats(booking.getEventId(), booking.getQuantity());
        booking.cancel();
        return booking;
    }

    private String newReference() {
        String reference;
        do {
            StringBuilder sb = new StringBuilder("BLT-");
            for (int i = 0; i < 6; i++) {
                sb.append(ALPHABET[RANDOM.nextInt(ALPHABET.length)]);
            }
            reference = sb.toString();
        } while (bookings.existsByReference(reference));
        return reference;
    }

    private static String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
