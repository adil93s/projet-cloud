package fr.efrei.billetterie.catalog.grpc;

import fr.efrei.billetterie.catalog.event.Event;
import fr.efrei.billetterie.catalog.event.EventCategory;
import fr.efrei.billetterie.catalog.event.EventService;
import fr.efrei.billetterie.grpc.catalog.v1.ReleaseSeatsRequest;
import fr.efrei.billetterie.grpc.catalog.v1.ReleaseSeatsResponse;
import fr.efrei.billetterie.grpc.catalog.v1.ReserveSeatsRequest;
import fr.efrei.billetterie.grpc.catalog.v1.ReserveSeatsResponse;
import io.grpc.Status;
import io.grpc.StatusRuntimeException;
import io.grpc.stub.StreamObserver;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(properties = "spring.grpc.server.port=0")
class CatalogGrpcServiceTest {

    @Autowired
    CatalogGrpcService grpc;

    @Autowired
    EventService events;

    private long eventId;

    @BeforeEach
    void setUp() {
        eventId = events.create(new Event("gRPC", null, EventCategory.CONFERENCE, "Salle", "Paris",
                OffsetDateTime.now().plusDays(1), new BigDecimal("12.50"), 10, null)).getId();
    }

    @Test
    void reserveReturnsUpdatedSummary() {
        var observer = new Recorder<ReserveSeatsResponse>();
        grpc.reserveSeats(ReserveSeatsRequest.newBuilder().setEventId(eventId).setQuantity(4)
                .setBookingReference("BK-TEST").build(), observer);

        assertThat(observer.error).isNull();
        assertThat(observer.values.get(0).getEvent().getAvailableSeats()).isEqualTo(6);
        assertThat(observer.values.get(0).getEvent().getUnitPrice()).isEqualTo("12.50");
    }

    @Test
    void overbookingMapsToFailedPrecondition() {
        var observer = new Recorder<ReserveSeatsResponse>();
        grpc.reserveSeats(ReserveSeatsRequest.newBuilder().setEventId(eventId).setQuantity(11).build(), observer);
        assertThat(observer.status()).isEqualTo(Status.Code.FAILED_PRECONDITION);
    }

    @Test
    void unknownEventMapsToNotFound() {
        var observer = new Recorder<ReserveSeatsResponse>();
        grpc.reserveSeats(ReserveSeatsRequest.newBuilder().setEventId(987_654).setQuantity(1).build(), observer);
        assertThat(observer.status()).isEqualTo(Status.Code.NOT_FOUND);
    }

    @Test
    void invalidQuantityMapsToInvalidArgument() {
        var observer = new Recorder<ReleaseSeatsResponse>();
        grpc.releaseSeats(ReleaseSeatsRequest.newBuilder().setEventId(eventId).setQuantity(0).build(), observer);
        assertThat(observer.status()).isEqualTo(Status.Code.INVALID_ARGUMENT);
    }

    /** StreamObserver minimal qui mémorise les réponses et l'erreur éventuelle. */
    static class Recorder<T> implements StreamObserver<T> {
        final List<T> values = new ArrayList<>();
        Throwable error;

        @Override public void onNext(T value) { values.add(value); }
        @Override public void onError(Throwable t) { error = t; }
        @Override public void onCompleted() { }

        Status.Code status() {
            return ((StatusRuntimeException) error).getStatus().getCode();
        }
    }
}
