package fr.efrei.billetterie.catalog;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

@Configuration(proxyBeanMethods = false)
class ClockConfig {

    /** Horloge injectable : les tests peuvent la figer. */
    @Bean
    Clock clock() {
        return Clock.systemUTC();
    }
}
