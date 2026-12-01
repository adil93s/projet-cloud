package fr.efrei.billetterie.catalog.event;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Version;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

@Entity
@Table(name = "events")
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(length = 1000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EventCategory category;

    @Column(nullable = false)
    private String venue;

    @Column(nullable = false)
    private String city;

    @Column(name = "starts_at", nullable = false)
    private OffsetDateTime startsAt;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(nullable = false)
    private int capacity;

    @Column(name = "available_seats", nullable = false)
    private int availableSeats;

    @Column(name = "image_url")
    private String imageUrl;

    /** Verrou optimiste : protège les mises à jour concurrentes faites via JPA. */
    @Version
    private long version;

    protected Event() {
        // requis par JPA
    }

    public Event(String title, String description, EventCategory category, String venue, String city,
                 OffsetDateTime startsAt, BigDecimal price, int capacity, String imageUrl) {
        this.title = title;
        this.description = description;
        this.category = category;
        this.venue = venue;
        this.city = city;
        this.startsAt = startsAt;
        this.price = price;
        this.capacity = capacity;
        this.availableSeats = capacity;
        this.imageUrl = imageUrl;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public EventCategory getCategory() { return category; }
    public String getVenue() { return venue; }
    public String getCity() { return city; }
    public OffsetDateTime getStartsAt() { return startsAt; }
    public BigDecimal getPrice() { return price; }
    public int getCapacity() { return capacity; }
    public int getAvailableSeats() { return availableSeats; }
    public String getImageUrl() { return imageUrl; }
    public long getVersion() { return version; }
}
