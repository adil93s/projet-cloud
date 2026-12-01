package fr.efrei.billetterie.booking.catalog;

import fr.efrei.billetterie.grpc.catalog.v1.CatalogServiceGrpc;
import fr.efrei.billetterie.grpc.catalog.v1.EventSummary;
import fr.efrei.billetterie.grpc.catalog.v1.ReleaseSeatsRequest;
import fr.efrei.billetterie.grpc.catalog.v1.ReserveSeatsRequest;
import io.grpc.StatusRuntimeException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.grpc.client.GrpcChannelFactory;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.TimeUnit;

/**
 * Client gRPC du catalogue. Le canal "catalog" est déclaré dans application.yaml
 * (spring.grpc.client.channel.catalog.target). Dans le cluster, le chiffrement mTLS
 * est assuré de façon transparente par les sidecars Istio.
 */
@Component
public class GrpcCatalogClient implements CatalogClient {

    private final CatalogServiceGrpc.CatalogServiceBlockingStub stub;
    private final Duration deadline;

    public GrpcCatalogClient(GrpcChannelFactory channels,
                             @Value("${billetterie.catalog.deadline:3s}") Duration deadline) {
        this.stub = CatalogServiceGrpc.newBlockingStub(channels.createChannel("catalog"));
        this.deadline = deadline;
    }

    @Override
    public ReservedEvent reserveSeats(long eventId, int quantity, String bookingReference) {
        try {
            EventSummary event = withDeadline().reserveSeats(ReserveSeatsRequest.newBuilder()
                    .setEventId(eventId)
                    .setQuantity(quantity)
                    .setBookingReference(bookingReference)
                    .build()).getEvent();
            return new ReservedEvent(event.getId(), event.getTitle(), event.getVenue() + ", " + event.getCity(),
                    Instant.parse(event.getStartsAt()), new BigDecimal(event.getUnitPrice()),
                    event.getAvailableSeats());
        } catch (StatusRuntimeException ex) {
            throw translate(ex);
        }
    }

    @Override
    public int releaseSeats(long eventId, int quantity, String bookingReference) {
        try {
            return withDeadline().releaseSeats(ReleaseSeatsRequest.newBuilder()
                    .setEventId(eventId)
                    .setQuantity(quantity)
                    .setBookingReference(bookingReference)
                    .build()).getAvailableSeats();
        } catch (StatusRuntimeException ex) {
            throw translate(ex);
        }
    }

    private CatalogServiceGrpc.CatalogServiceBlockingStub withDeadline() {
        return stub.withDeadlineAfter(deadline.toMillis(), TimeUnit.MILLISECONDS);
    }

    /** Codes gRPC -> exceptions métier, traduites ensuite en statuts HTTP. */
    static RuntimeException translate(StatusRuntimeException ex) {
        String detail = ex.getStatus().getDescription();
        return switch (ex.getStatus().getCode()) {
            case NOT_FOUND -> new CatalogRejectedException(CatalogRejectedException.Reason.NOT_FOUND, detail);
            case FAILED_PRECONDITION ->
                    new CatalogRejectedException(CatalogRejectedException.Reason.NOT_ENOUGH_SEATS, detail);
            case INVALID_ARGUMENT -> new CatalogRejectedException(CatalogRejectedException.Reason.INVALID, detail);
            default -> new CatalogUnavailableException(
                    "Catalogue indisponible (" + ex.getStatus().getCode() + ")", ex);
        };
    }
}
