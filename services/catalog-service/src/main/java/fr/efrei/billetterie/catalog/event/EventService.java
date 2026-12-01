package fr.efrei.billetterie.catalog.event;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.OffsetDateTime;
import java.util.List;

@Service
public class EventService {

    private final EventRepository repository;
    private final Clock clock;

    public EventService(EventRepository repository, Clock clock) {
        this.repository = repository;
        this.clock = clock;
    }

    /** Événements à venir, éventuellement filtrés par catégorie. */
    @Transactional(readOnly = true)
    public List<Event> upcoming(EventCategory category) {
        OffsetDateTime now = OffsetDateTime.now(clock);
        return category == null
                ? repository.findByStartsAtAfterOrderByStartsAtAsc(now)
                : repository.findByCategoryAndStartsAtAfterOrderByStartsAtAsc(category, now);
    }

    @Transactional(readOnly = true)
    public Event get(long id) {
        return repository.findById(id).orElseThrow(() -> new EventNotFoundException(id));
    }

    @Transactional
    public Event create(Event event) {
        return repository.save(event);
    }

    /** Réserve des places ; lève une exception métier si c'est impossible. */
    @Transactional
    public Event reserveSeats(long id, int quantity) {
        if (quantity <= 0) {
            throw new IllegalArgumentException("La quantité doit être positive");
        }
        if (repository.decrementSeats(id, quantity) == 0) {
            Event event = get(id);
            throw new NotEnoughSeatsException(id, quantity, event.getAvailableSeats());
        }
        return get(id);
    }

    /** Libère des places suite à une annulation. */
    @Transactional
    public Event releaseSeats(long id, int quantity) {
        if (quantity <= 0) {
            throw new IllegalArgumentException("La quantité doit être positive");
        }
        if (repository.incrementSeats(id, quantity) == 0) {
            get(id); // lève EventNotFoundException si l'événement n'existe pas
            throw new IllegalStateException("Impossible de libérer plus de places que la capacité");
        }
        return get(id);
    }
}
