package fr.efrei.billetterie.catalog.event;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class EventService {

    private final EventRepository events;

    public EventService(EventRepository events) {
        this.events = events;
    }

    public List<Event> list(Category category) {
        return category == null
                ? events.findAllByOrderByStartsAtAsc()
                : events.findByCategoryOrderByStartsAtAsc(category);
    }

    public Event get(long id) {
        return events.findById(id).orElseThrow(() -> new EventNotFoundException(id));
    }

    @Transactional
    public Event create(Event event) {
        return events.save(event);
    }

    @Transactional
    public Event reserveSeats(long id, int quantity) {
        requirePositive(quantity);
        if (events.reserveSeats(id, quantity) == 0) {
            Event event = get(id);
            throw new NotEnoughSeatsException(id, quantity, event.getAvailableSeats());
        }
        return get(id);
    }

    @Transactional
    public Event releaseSeats(long id, int quantity) {
        requirePositive(quantity);
        if (events.releaseSeats(id, quantity) == 0) {
            Event event = get(id);
            throw new IllegalArgumentException("Impossible de rendre " + quantity
                    + " place(s) : la capacité de l'événement " + event.getId() + " serait dépassée");
        }
        return get(id);
    }

    private static void requirePositive(int quantity) {
        if (quantity <= 0) {
            throw new IllegalArgumentException("La quantité doit être positive");
        }
    }
}
