package fr.efrei.billetterie.booking;

import fr.efrei.billetterie.booking.catalog.CatalogClient;
import fr.efrei.billetterie.booking.catalog.CatalogRejectedException;
import fr.efrei.billetterie.booking.catalog.CatalogUnavailableException;
import fr.efrei.billetterie.booking.catalog.ReservedEvent;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.time.Instant;

import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class BookingApiTest {

    @Autowired
    MockMvc mvc;

    @MockitoBean
    CatalogClient catalog;

    private static String body(long eventId, int quantity, String email) {
        return """
                {"eventId":%d,"quantity":%d,"customerName":"Ada Lovelace","customerEmail":"%s"}
                """.formatted(eventId, quantity, email);
    }

    private void catalogAccepts() {
        given(catalog.reserveSeats(eq(1L), anyInt(), anyString())).willReturn(new ReservedEvent(1, "Jazz",
                "Cité de la Musique, Paris", Instant.parse("2030-01-01T20:00:00Z"), new BigDecimal("28.00"), 8));
    }

    @Test
    void bookingComputesTotalAndCanBeListedByEmail() throws Exception {
        catalogAccepts();
        mvc.perform(post("/api/bookings").contentType(MediaType.APPLICATION_JSON).content(body(1, 3, "Ada@Example.org")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.reference").value(org.hamcrest.Matchers.startsWith("BK-")))
                .andExpect(jsonPath("$.totalPrice").value(84.00))
                .andExpect(jsonPath("$.status").value("CONFIRMED"));

        mvc.perform(get("/api/bookings").param("email", "ada@example.org"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].eventTitle").value("Jazz"));
    }

    @Test
    void cancellationReleasesSeatsOnce() throws Exception {
        catalogAccepts();
        MvcResult created = mvc.perform(post("/api/bookings").contentType(MediaType.APPLICATION_JSON)
                .content(body(1, 2, "grace@example.org"))).andReturn();
        String reference = com.jayway.jsonpath.JsonPath.read(created.getResponse().getContentAsString(), "$.reference");

        mvc.perform(post("/api/bookings/{ref}/cancel", reference))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));
        verify(catalog).releaseSeats(1L, 2, reference);

        mvc.perform(post("/api/bookings/{ref}/cancel", reference)).andExpect(status().isConflict());
    }

    @Test
    void soldOutEventReturnsConflict() throws Exception {
        given(catalog.reserveSeats(anyLong(), anyInt(), anyString())).willThrow(
                new CatalogRejectedException(CatalogRejectedException.Reason.NOT_ENOUGH_SEATS, "complet"));
        mvc.perform(post("/api/bookings").contentType(MediaType.APPLICATION_JSON).content(body(2, 1, "a@b.fr")))
                .andExpect(status().isConflict());
    }

    @Test
    void catalogOutageReturnsServiceUnavailable() throws Exception {
        given(catalog.reserveSeats(anyLong(), anyInt(), anyString())).willThrow(
                new CatalogUnavailableException("down", null));
        mvc.perform(post("/api/bookings").contentType(MediaType.APPLICATION_JSON).content(body(2, 1, "a@b.fr")))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.title").value("Catalogue indisponible"));
    }

    @Test
    void invalidRequestIsRejected() throws Exception {
        mvc.perform(post("/api/bookings").contentType(MediaType.APPLICATION_JSON).content(body(1, 50, "not-an-email")))
                .andExpect(status().isBadRequest());
    }

    @Test
    void unknownReferenceReturns404() throws Exception {
        mvc.perform(get("/api/bookings/BK-NOPE")).andExpect(status().isNotFound());
    }
}
