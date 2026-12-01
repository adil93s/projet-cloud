package fr.efrei.billetterie.booking.catalog;

import fr.efrei.billetterie.catalog.grpc.v1.CatalogServiceGrpc;
import java.time.Duration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.grpc.client.GrpcChannelFactory;

@Configuration(proxyBeanMethods = false)
class CatalogClientConfig {

    /** Canal "catalog" : cible définie par spring.grpc.client.channel.catalog.target. */
    @Bean
    CatalogClient catalogClient(GrpcChannelFactory channels,
                                @Value("${billetterie.catalog.deadline:3s}") Duration deadline) {
        return new CatalogClient(CatalogServiceGrpc.newBlockingStub(channels.createChannel("catalog")), deadline);
    }
}
