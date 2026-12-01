package fr.efrei.billetterie.catalog;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import fr.efrei.billetterie.catalog.grpc.v1.CatalogServiceGrpc;
import fr.efrei.billetterie.catalog.grpc.v1.GetEventRequest;
import fr.efrei.billetterie.catalog.grpc.v1.ReleaseSeatsRequest;
import fr.efrei.billetterie.catalog.grpc.v1.ReserveSeatsRequest;
import io.grpc.ManagedChannel;
import io.grpc.ManagedChannelBuilder;
import io.grpc.Status;
import io.grpc.StatusRuntimeException;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.grpc.test.autoconfigure.LocalGrpcServerPort;
import org.springframework.boot.test.context.SpringBootTest;

/** Appels gRPC réels (Netty, port aléatoire), comme le fera booking-service. */
@SpringBootTest(properties = "spring.grpc.server.port=0")
class CatalogGrpcTest {

    @LocalGrpcServerPort
    int port;

    ManagedChannel channel;
    CatalogServiceGrpc.CatalogServiceBlockingStub catalog;

    @BeforeEach
    void connect() {
        channel = ManagedChannelBuilder.forAddress("localhost", port).usePlaintext().build();
        catalog = CatalogServiceGrpc.newBlockingStub(channel);
    }

    @AfterEach
    void disconnect() {
        channel.shutdownNow();
    }

    @Test
    void reserveEtRendDesPlaces() {
        int before = catalog.getEvent(GetEventRequest.newBuilder().setEventId(2).build()).getAvailableSeats();

        var reserved = catalog.reserveSeats(ReserveSeatsRequest.newBuilder().setEventId(2).setQuantity(3).build());
        assertThat(reserved.getEvent().getAvailableSeats()).isEqualTo(before - 3);
        assertThat(reserved.getEvent().getPriceCents()).isPositive();

        var released = catalog.releaseSeats(ReleaseSeatsRequest.newBuilder().setEventId(2).setQuantity(3).build());
        assertThat(released.getAvailableSeats()).isEqualTo(before);
    }

    @Test
    void refuseQuandIlNyAPlusAssezDePlaces() {
        assertThatThrownBy(() -> catalog.reserveSeats(
                ReserveSeatsRequest.newBuilder().setEventId(1).setQuantity(1_000_000).build()))
                .isInstanceOfSatisfying(StatusRuntimeException.class,
                        e -> assertThat(e.getStatus().getCode()).isEqualTo(Status.Code.FAILED_PRECONDITION));
    }

    @Test
    void evenementInconnu() {
        assertThatThrownBy(() -> catalog.getEvent(GetEventRequest.newBuilder().setEventId(424242).build()))
                .isInstanceOfSatisfying(StatusRuntimeException.class,
                        e -> assertThat(e.getStatus().getCode()).isEqualTo(Status.Code.NOT_FOUND));
    }

    @Test
    void quantiteNegativeRefusee() {
        assertThatThrownBy(() -> catalog.reserveSeats(
                ReserveSeatsRequest.newBuilder().setEventId(1).setQuantity(-2).build()))
                .isInstanceOfSatisfying(StatusRuntimeException.class,
                        e -> assertThat(e.getStatus().getCode()).isEqualTo(Status.Code.INVALID_ARGUMENT));
    }
}
