package fr.efrei.billetterie.booking;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import fr.efrei.billetterie.booking.catalog.CatalogClient;
import fr.efrei.billetterie.booking.catalog.CatalogException;
import fr.efrei.billetterie.catalog.grpc.v1.CatalogServiceGrpc;
import fr.efrei.billetterie.catalog.grpc.v1.Event;
import fr.efrei.billetterie.catalog.grpc.v1.ReserveSeatsRequest;
import fr.efrei.billetterie.catalog.grpc.v1.ReserveSeatsResponse;
import io.grpc.ManagedChannel;
import io.grpc.Server;
import io.grpc.Status;
import io.grpc.inprocess.InProcessChannelBuilder;
import io.grpc.inprocess.InProcessServerBuilder;
import io.grpc.stub.StreamObserver;
import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;

/** Le client gRPC contre un faux catalogue en mémoire : traduction des statuts et échéance. */
class CatalogClientTest {

    Server server;
    ManagedChannel channel;

    CatalogClient clientFor(CatalogServiceGrpc.CatalogServiceImplBase fake, Duration deadline) throws Exception {
        String name = InProcessServerBuilder.generateName();
        server = InProcessServerBuilder.forName(name).directExecutor().addService(fake).build().start();
        channel = InProcessChannelBuilder.forName(name).directExecutor().build();
        return new CatalogClient(CatalogServiceGrpc.newBlockingStub(channel), deadline);
    }

    @AfterEach
    void stop() {
        channel.shutdownNow();
        server.shutdownNow();
    }

    @Test
    void convertitLaReponse() throws Exception {
        CatalogClient client = clientFor(new CatalogServiceGrpc.CatalogServiceImplBase() {
            @Override
            public void reserveSeats(ReserveSeatsRequest req, StreamObserver<ReserveSeatsResponse> out) {
                out.onNext(ReserveSeatsResponse.newBuilder().setEvent(Event.newBuilder()
                        .setId(req.getEventId()).setTitle("Jazz").setVenue("Théâtre antique").setCity("Vienne")
                        .setStartsAt("2027-07-02T19:30:00Z").setPriceCents(3800).setAvailableSeats(10)).build());
                out.onCompleted();
            }
        }, Duration.ofSeconds(2));

        var event = client.reserveSeats(2, 2);

        assertThat(event.title()).isEqualTo("Jazz");
        assertThat(event.startsAt()).isEqualTo(Instant.parse("2027-07-02T19:30:00Z"));
        assertThat(event.priceCents()).isEqualTo(3800);
    }

    @Test
    void traduitFailedPreconditionEnPlacesInsuffisantes() throws Exception {
        CatalogClient client = clientFor(failingWith(Status.FAILED_PRECONDITION.withDescription("complet")),
                Duration.ofSeconds(2));

        assertThatThrownBy(() -> client.reserveSeats(1, 5))
                .isInstanceOfSatisfying(CatalogException.class, e -> {
                    assertThat(e.reason()).isEqualTo(CatalogException.Reason.NOT_ENOUGH_SEATS);
                    assertThat(e.getMessage()).isEqualTo("complet");
                });
    }

    @Test
    void traduitNotFound() throws Exception {
        CatalogClient client = clientFor(failingWith(Status.NOT_FOUND), Duration.ofSeconds(2));

        assertThatThrownBy(() -> client.reserveSeats(1, 1))
                .isInstanceOfSatisfying(CatalogException.class,
                        e -> assertThat(e.reason()).isEqualTo(CatalogException.Reason.EVENT_NOT_FOUND));
    }

    @Test
    void catalogueTropLentDevientIndisponible() throws Exception {
        CatalogClient client = clientFor(new CatalogServiceGrpc.CatalogServiceImplBase() {
            @Override
            public void reserveSeats(ReserveSeatsRequest req, StreamObserver<ReserveSeatsResponse> out) {
                // ne répond jamais
            }
        }, Duration.ofMillis(100));

        assertThatThrownBy(() -> client.reserveSeats(1, 1))
                .isInstanceOfSatisfying(CatalogException.class,
                        e -> assertThat(e.reason()).isEqualTo(CatalogException.Reason.UNAVAILABLE));
    }

    private static CatalogServiceGrpc.CatalogServiceImplBase failingWith(Status status) {
        return new CatalogServiceGrpc.CatalogServiceImplBase() {
            @Override
            public void reserveSeats(ReserveSeatsRequest req, StreamObserver<ReserveSeatsResponse> out) {
                out.onError(status.asRuntimeException());
            }
        };
    }
}
