package fr.efrei.billetterie.booking.booking;

import fr.efrei.billetterie.booking.catalog.CatalogEvent;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "bookings")
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 12)
    private String reference;

    @Column(name = "event_id", nullable = false)
    private long eventId;

    // Copie des infos de l'événement au moment de l'achat (le billet ne doit pas
    // changer si le catalogue est modifié ensuite).
    @Column(name = "event_title", nullable = false)
    private String eventTitle;

    @Column(name = "event_venue", nullable = false)
    private String eventVenue;

    @Column(name = "event_city", nullable = false)
    private String eventCity;

    @Column(name = "event_starts_at", nullable = false)
    private Instant eventStartsAt;

    @Column(name = "customer_name", nullable = false)
    private String customerName;

    @Column(name = "customer_email", nullable = false)
    private String customerEmail;

    @Column(nullable = false)
    private int quantity;

    @Column(name = "unit_price_cents", nullable = false)
    private long unitPriceCents;

    @Column(name = "total_cents", nullable = false)
    private long totalCents;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private BookingStatus status;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "cancelled_at")
    private Instant cancelledAt;

    protected Booking() {
    }

    Booking(String reference, CatalogEvent event, String customerName, String customerEmail, int quantity) {
        this.reference = reference;
        this.eventId = event.id();
        this.eventTitle = event.title();
        this.eventVenue = event.venue();
        this.eventCity = event.city();
        this.eventStartsAt = event.startsAt();
        this.customerName = customerName;
        this.customerEmail = customerEmail;
        this.quantity = quantity;
        this.unitPriceCents = event.priceCents();
        this.totalCents = event.priceCents() * quantity;
        this.status = BookingStatus.CONFIRMED;
        this.createdAt = Instant.now();
    }

    void cancel() {
        this.status = BookingStatus.CANCELLED;
        this.cancelledAt = Instant.now();
    }

    public Long getId() { return id; }
    public String getReference() { return reference; }
    public long getEventId() { return eventId; }
    public String getEventTitle() { return eventTitle; }
    public String getEventVenue() { return eventVenue; }
    public String getEventCity() { return eventCity; }
    public Instant getEventStartsAt() { return eventStartsAt; }
    public String getCustomerName() { return customerName; }
    public String getCustomerEmail() { return customerEmail; }
    public int getQuantity() { return quantity; }
    public long getUnitPriceCents() { return unitPriceCents; }
    public long getTotalCents() { return totalCents; }
    public BookingStatus getStatus() { return status; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getCancelledAt() { return cancelledAt; }
}
