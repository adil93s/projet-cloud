package fr.efrei.billetterie.catalog.grpc;

import fr.efrei.billetterie.catalog.event.Event;
import fr.efrei.billetterie.catalog.event.EventNotFoundException;
import fr.efrei.billetterie.catalog.event.EventService;
import fr.efrei.billetterie.catalog.event.NotEnoughSeatsException;
import fr.efrei.billetterie.catalog.grpc.v1.CatalogServiceGrpc;
import fr.efrei.billetterie.catalog.grpc.v1.GetEventRequest;
import fr.efrei.billetterie.catalog.grpc.v1.ReleaseSeatsRequest;
import fr.efrei.billetterie.catalog.grpc.v1.ReleaseSeatsResponse;
import fr.efrei.billetterie.catalog.grpc.v1.ReserveSeatsRequest;
import fr.efrei.billetterie.catalog.grpc.v1.ReserveSeatsResponse;
import io.grpc.Status;
import io.grpc.StatusRuntimeException;
import io.grpc.stub.StreamObserver;
import java.util.function.Supplier;
import org.springframework.grpc.server.service.GrpcService;

/** API interne appelée par booking-service (port gRPC, jamais exposé par la gateway). */
@GrpcService
public class CatalogGrpcService extends CatalogServiceGrpc.CatalogServiceImplBase {

    private final EventService events;

    public CatalogGrpcService(EventService events) {
        this.events = events;
    }

    @Override
    public void getEvent(GetEventRequest request,
                         StreamObserver<fr.efrei.billetterie.catalog.grpc.v1.Event> response) {
        respond(response, () -> toProto(events.get(request.getEventId())));
    }

    @Override
    public void reserveSeats(ReserveSeatsRequest request, StreamObserver<ReserveSeatsResponse> response) {
        respond(response, () -> ReserveSeatsResponse.newBuilder()
                .setEvent(toProto(events.reserveSeats(request.getEventId(), request.getQuantity())))
                .build());
    }

    @Override
    public void releaseSeats(ReleaseSeatsRequest request, StreamObserver<ReleaseSeatsResponse> response) {
        respond(response, () -> ReleaseSeatsResponse.newBuilder()
                .setAvailableSeats(events.releaseSeats(request.getEventId(), request.getQuantity())
                        .getAvailableSeats())
                .build());
    }

    private static <T> void respond(StreamObserver<T> observer, Supplier<T> call) {
        try {
            observer.onNext(call.get());
            observer.onCompleted();
        } catch (RuntimeException e) {
            observer.onError(toStatus(e));
        }
    }

    private static StatusRuntimeException toStatus(RuntimeException e) {
        Status status;
        if (e instanceof EventNotFoundException) {
            status = Status.NOT_FOUND;
        } else if (e instanceof NotEnoughSeatsException) {
            status = Status.FAILED_PRECONDITION;
        } else if (e instanceof IllegalArgumentException) {
            status = Status.INVALID_ARGUMENT;
        } else {
            status = Status.INTERNAL;
        }
        return status.withDescription(e.getMessage()).withCause(e).asRuntimeException();
    }

    static fr.efrei.billetterie.catalog.grpc.v1.Event toProto(Event e) {
        return fr.efrei.billetterie.catalog.grpc.v1.Event.newBuilder()
                .setId(e.getId())
                .setTitle(e.getTitle())
                .setVenue(e.getVenue())
                .setCity(e.getCity())
                .setStartsAt(e.getStartsAt().toInstant().toString())
                .setPriceCents(e.getPriceCents())
                .setTotalSeats(e.getTotalSeats())
                .setAvailableSeats(e.getAvailableSeats())
                .build();
    }
}
