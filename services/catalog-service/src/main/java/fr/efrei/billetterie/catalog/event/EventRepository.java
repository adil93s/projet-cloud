package fr.efrei.billetterie.catalog.event;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface EventRepository extends JpaRepository<Event, Long> {

    List<Event> findAllByOrderByStartsAtAsc();

    List<Event> findByCategoryOrderByStartsAtAsc(Category category);

    /**
     * Décrémente le stock en une seule requête : deux réservations simultanées
     * ne peuvent pas vendre la même place. Renvoie 0 si le stock est insuffisant.
     */
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("update Event e set e.availableSeats = e.availableSeats - :quantity "
            + "where e.id = :id and e.availableSeats >= :quantity")
    int reserveSeats(@Param("id") long id, @Param("quantity") int quantity);

    /** Rend des places sans jamais dépasser la capacité de la salle. */
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("update Event e set e.availableSeats = e.availableSeats + :quantity "
            + "where e.id = :id and e.availableSeats + :quantity <= e.totalSeats")
    int releaseSeats(@Param("id") long id, @Param("quantity") int quantity);
}
