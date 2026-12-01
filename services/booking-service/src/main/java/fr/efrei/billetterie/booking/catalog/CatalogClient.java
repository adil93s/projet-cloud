package fr.efrei.billetterie.booking.catalog;

import fr.efrei.billetterie.catalog.grpc.v1.CatalogServiceGrpc.CatalogServiceBlockingStub;
import fr.efrei.billetterie.catalog.grpc.v1.Event;
import fr.efrei.billetterie.catalog.grpc.v1.GetEventRequest;
import fr.efrei.billetterie.catalog.grpc.v1.ReleaseSeatsRequest;
import fr.efrei.billetterie.catalog.grpc.v1.ReserveSeatsRequest;
import io.grpc.StatusRuntimeException;
import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.TimeUnit;
import java.util.function.Supplier;

/**
 * Appels gRPC vers catalog-service. Chaque appel a une échéance : si le
 * catalogue ne répond pas, la réservation échoue vite au lieu de bloquer.
 */
public class CatalogClient {

    private final CatalogServiceBlockingStub stub;
    private final Duration deadline;

    public CatalogClient(CatalogServiceBlockingStub stub, Duration deadline) {
        this.stub = stub;
        this.deadline = deadline;
    }

    public CatalogEvent getEvent(long eventId) {
        return call(() -> toEvent(withDeadline().getEvent(
                GetEventRequest.newBuilder().setEventId(eventId).build())));
    }

    public CatalogEvent reserveSeats(long eventId, int quantity) {
        return call(() -> toEvent(withDeadline().reserveSeats(
                ReserveSeatsRequest.newBuilder().setEventId(eventId).setQuantity(quantity).build()).getEvent()));
    }

    public int releaseSeats(long eventId, int quantity) {
        return call(() -> withDeadline().releaseSeats(
                ReleaseSeatsRequest.newBuilder().setEventId(eventId).setQuantity(quantity).build()).getAvailableSeats());
    }

    private CatalogServiceBlockingStub withDeadline() {
        return stub.withDeadlineAfter(deadline.toMillis(), TimeUnit.MILLISECONDS);
    }

    private static <T> T call(Supplier<T> grpcCall) {
        try {
            return grpcCall.get();
        } catch (StatusRuntimeException e) {
            throw translate(e);
        }
    }

    private static CatalogException translate(StatusRuntimeException e) {
        String detail = e.getStatus().getDescription();
        return switch (e.getStatus().getCode()) {
            case NOT_FOUND -> new CatalogException(CatalogException.Reason.EVENT_NOT_FOUND, detail, e);
            case FAILED_PRECONDITION -> new CatalogException(CatalogException.Reason.NOT_ENOUGH_SEATS, detail, e);
            case INVALID_ARGUMENT -> new CatalogException(CatalogException.Reason.INVALID_REQUEST, detail, e);
            default -> new CatalogException(CatalogException.Reason.UNAVAILABLE,
                    "Catalogue indisponible (" + e.getStatus().getCode() + ")", e);
        };
    }

    private static CatalogEvent toEvent(Event e) {
        return new CatalogEvent(e.getId(), e.getTitle(), e.getVenue(), e.getCity(),
                Instant.parse(e.getStartsAt()), e.getPriceCents(), e.getAvailableSeats());
    }
}
