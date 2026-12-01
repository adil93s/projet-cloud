package fr.efrei.billetterie.booking.catalog;

import io.grpc.Status;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class GrpcCatalogClientTest {

    @Test
    void mapsBusinessStatusCodes() {
        assertThat(GrpcCatalogClient.translate(Status.NOT_FOUND.asRuntimeException()))
                .isInstanceOfSatisfying(CatalogRejectedException.class,
                        e -> assertThat(e.getReason()).isEqualTo(CatalogRejectedException.Reason.NOT_FOUND));
        assertThat(GrpcCatalogClient.translate(Status.FAILED_PRECONDITION.asRuntimeException()))
                .isInstanceOfSatisfying(CatalogRejectedException.class,
                        e -> assertThat(e.getReason()).isEqualTo(CatalogRejectedException.Reason.NOT_ENOUGH_SEATS));
    }

    @Test
    void transportFailuresBecomeUnavailable() {
        assertThat(GrpcCatalogClient.translate(Status.UNAVAILABLE.asRuntimeException()))
                .isInstanceOf(CatalogUnavailableException.class);
        assertThat(GrpcCatalogClient.translate(Status.DEADLINE_EXCEEDED.asRuntimeException()))
                .isInstanceOf(CatalogUnavailableException.class);
    }
}
