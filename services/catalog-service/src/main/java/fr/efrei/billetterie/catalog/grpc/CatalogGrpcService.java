package fr.efrei.billetterie.catalog.grpc;

import fr.efrei.billetterie.catalog.event.Event;
import fr.efrei.billetterie.catalog.event.EventNotFoundException;
import fr.efrei.billetterie.catalog.event.EventService;
import fr.efrei.billetterie.catalog.event.NotEnoughSeatsException;
import fr.efrei.billetterie.grpc.catalog.v1.CatalogServiceGrpc;
import fr.efrei.billetterie.grpc.catalog.v1.EventSummary;
import fr.efrei.billetterie.grpc.catalog.v1.GetEventRequest;
import fr.efrei.billetterie.grpc.catalog.v1.ReleaseSeatsRequest;
import fr.efrei.billetterie.grpc.catalog.v1.ReleaseSeatsResponse;
import fr.efrei.billetterie.grpc.catalog.v1.ReserveSeatsRequest;
import fr.efrei.billetterie.grpc.catalog.v1.ReserveSeatsResponse;
import io.grpc.Status;
import io.grpc.stub.StreamObserver;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.function.Supplier;

/**
 * Implémentation serveur du contrat gRPC (proto/billetterie/catalog/v1/catalog.proto).
 * Les exceptions métier sont traduites en codes de statut gRPC standard.
 */
@Service
public class CatalogGrpcService extends CatalogServiceGrpc.CatalogServiceImplBase {

    private static final Logger log = LoggerFactory.getLogger(CatalogGrpcService.class);

    private final EventService events;

    public CatalogGrpcService(EventService events) {
        this.events = events;
    }

    @Override
    public void getEvent(GetEventRequest request, StreamObserver<EventSummary> response) {
        respond(response, () -> toSummary(events.get(request.getEventId())));
    }

    @Override
    public void reserveSeats(ReserveSeatsRequest request, StreamObserver<ReserveSeatsResponse> response) {
        respond(response, () -> {
            Event event = events.reserveSeats(request.getEventId(), request.getQuantity());
            log.info("Réservation {} : {} place(s) pour l'événement {}",
                    request.getBookingReference(), request.getQuantity(), request.getEventId());
            return ReserveSeatsResponse.newBuilder().setEvent(toSummary(event)).build();
        });
    }

    @Override
    public void releaseSeats(ReleaseSeatsRequest request, StreamObserver<ReleaseSeatsResponse> response) {
        respond(response, () -> {
            Event event = events.releaseSeats(request.getEventId(), request.getQuantity());
            log.info("Annulation {} : {} place(s) libérée(s) pour l'événement {}",
                    request.getBookingReference(), request.getQuantity(), request.getEventId());
            return ReleaseSeatsResponse.newBuilder().setAvailableSeats(event.getAvailableSeats()).build();
        });
    }

    private static <T> void respond(StreamObserver<T> observer, Supplier<T> action) {
        try {
            observer.onNext(action.get());
            observer.onCompleted();
        } catch (EventNotFoundException ex) {
            observer.onError(Status.NOT_FOUND.withDescription(ex.getMessage()).asRuntimeException());
        } catch (NotEnoughSeatsException | IllegalStateException ex) {
            observer.onError(Status.FAILED_PRECONDITION.withDescription(ex.getMessage()).asRuntimeException());
        } catch (IllegalArgumentException ex) {
            observer.onError(Status.INVALID_ARGUMENT.withDescription(ex.getMessage()).asRuntimeException());
        }
    }

    static EventSummary toSummary(Event e) {
        return EventSummary.newBuilder()
                .setId(e.getId())
                .setTitle(e.getTitle())
                .setVenue(e.getVenue())
                .setCity(e.getCity())
                .setStartsAt(e.getStartsAt().toInstant().toString())
                .setUnitPrice(e.getPrice().toPlainString())
                .setAvailableSeats(e.getAvailableSeats())
                .build();
    }
}
