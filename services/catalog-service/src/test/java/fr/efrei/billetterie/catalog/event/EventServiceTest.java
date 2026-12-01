package fr.efrei.billetterie.catalog.event;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
class EventServiceTest {

    @Autowired
    EventService service;

    private long eventId;

    @BeforeEach
    void createEvent() {
        Event event = new Event("Test", "desc", EventCategory.CONCERT, "Salle", "Paris",
                OffsetDateTime.now().plusDays(3), new BigDecimal("10.00"), 5, null);
        eventId = service.create(event).getId();
    }

    @Test
    void reserveSeatsDecrementsAvailability() {
        Event updated = service.reserveSeats(eventId, 3);
        assertThat(updated.getAvailableSeats()).isEqualTo(2);
    }

    @Test
    void reserveMoreThanAvailableIsRejected() {
        assertThatThrownBy(() -> service.reserveSeats(eventId, 6))
                .isInstanceOf(NotEnoughSeatsException.class)
                .hasMessageContaining("5 disponibles");
        assertThat(service.get(eventId).getAvailableSeats()).isEqualTo(5);
    }

    @Test
    void releaseSeatsRestoresAvailability() {
        service.reserveSeats(eventId, 4);
        assertThat(service.releaseSeats(eventId, 4).getAvailableSeats()).isEqualTo(5);
    }

    @Test
    void releaseBeyondCapacityIsRejected() {
        assertThatThrownBy(() -> service.releaseSeats(eventId, 1)).isInstanceOf(IllegalStateException.class);
    }

    @Test
    void unknownEventIsReported() {
        assertThatThrownBy(() -> service.reserveSeats(999_999, 1)).isInstanceOf(EventNotFoundException.class);
    }
}
