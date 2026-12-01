package fr.efrei.billetterie.catalog.event;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.OffsetDateTime;
import java.util.List;

public interface EventRepository extends JpaRepository<Event, Long> {

    List<Event> findByStartsAtAfterOrderByStartsAtAsc(OffsetDateTime from);

    List<Event> findByCategoryAndStartsAtAfterOrderByStartsAtAsc(EventCategory category, OffsetDateTime from);

    /**
     * Décrément atomique : la condition sur available_seats évite la survente
     * même si deux réservations arrivent en même temps.
     *
     * @return 1 si les places ont été réservées, 0 sinon
     */
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
            update Event e
               set e.availableSeats = e.availableSeats - :quantity, e.version = e.version + 1
             where e.id = :id and e.availableSeats >= :quantity
            """)
    int decrementSeats(@Param("id") long id, @Param("quantity") int quantity);

    /** Remet des places en vente (annulation), sans dépasser la capacité. */
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
            update Event e
               set e.availableSeats = e.availableSeats + :quantity, e.version = e.version + 1
             where e.id = :id and e.availableSeats + :quantity <= e.capacity
            """)
    int incrementSeats(@Param("id") long id, @Param("quantity") int quantity);
}
