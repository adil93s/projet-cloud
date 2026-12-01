package fr.efrei.billetterie.booking;

import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import fr.efrei.billetterie.booking.catalog.CatalogClient;
import fr.efrei.billetterie.booking.catalog.CatalogEvent;
import fr.efrei.billetterie.booking.catalog.CatalogException;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class BookingApiTest {

    static final CatalogEvent CONCERT = new CatalogEvent(1, "Nuit Électro", "Zénith", "Paris",
            Instant.parse("2027-02-13T20:00:00Z"), 4500, 100);

    @Autowired
    MockMvc mvc;

    @MockitoBean
    CatalogClient catalog;

    @Test
    void reserveCalculeLeTotalEtRenvoieUneReference() throws Exception {
        when(catalog.reserveSeats(1, 2)).thenReturn(CONCERT);

        mvc.perform(post("/api/bookings").contentType(MediaType.APPLICATION_JSON).content(body("Ada@Example.com", 2)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.reference").value(org.hamcrest.Matchers.matchesPattern("BLT-[A-Z2-9]{6}")))
                .andExpect(jsonPath("$.totalCents").value(9000))
                .andExpect(jsonPath("$.customerEmail").value("ada@example.com"))
                .andExpect(jsonPath("$.status").value("CONFIRMED"));
    }

    @Test
    void listeLesBilletsDUnClient() throws Exception {
        when(catalog.reserveSeats(1, 1)).thenReturn(CONCERT);
        mvc.perform(post("/api/bookings").contentType(MediaType.APPLICATION_JSON).content(body("grace@example.com", 1)))
                .andExpect(status().isCreated());

        mvc.perform(get("/api/bookings").param("email", "GRACE@example.com"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].eventTitle").value("Nuit Électro"));
    }

    @Test
    void annulerRendLesPlacesUneSeuleFois() throws Exception {
        when(catalog.reserveSeats(1, 3)).thenReturn(CONCERT);
        String created = mvc.perform(post("/api/bookings").contentType(MediaType.APPLICATION_JSON)
                        .content(body("linus@example.com", 3)))
                .andReturn().getResponse().getContentAsString();
        String reference = JsonPath.read(created, "$.reference");

        mvc.perform(post("/api/bookings/{ref}/cancel", reference))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));
        mvc.perform(post("/api/bookings/{ref}/cancel", reference))
                .andExpect(status().isOk());

        verify(catalog, org.mockito.Mockito.times(1)).releaseSeats(1, 3);
    }

    @Test
    void completRenvoie409() throws Exception {
        when(catalog.reserveSeats(anyLong(), anyInt())).thenThrow(new CatalogException(
                CatalogException.Reason.NOT_ENOUGH_SEATS, "Plus assez de places", null));

        mvc.perform(post("/api/bookings").contentType(MediaType.APPLICATION_JSON).content(body("a@b.fr", 2)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("Plus assez de places"));
    }

    @Test
    void catalogueEnPanneRenvoie503() throws Exception {
        when(catalog.reserveSeats(anyLong(), anyInt())).thenThrow(new CatalogException(
                CatalogException.Reason.UNAVAILABLE, "Catalogue indisponible (UNAVAILABLE)", null));

        mvc.perform(post("/api/bookings").contentType(MediaType.APPLICATION_JSON).content(body("a@b.fr", 2)))
                .andExpect(status().isServiceUnavailable());
    }

    @Test
    void requeteInvalideNAppellePasLeCatalogue() throws Exception {
        mvc.perform(post("/api/bookings").contentType(MediaType.APPLICATION_JSON).content(body("pas-un-email", 50)))
                .andExpect(status().isBadRequest());
        verify(catalog, never()).reserveSeats(anyLong(), eq(50));
    }

    @Test
    void referenceInconnueRenvoie404() throws Exception {
        mvc.perform(get("/api/bookings/BLT-ZZZZZZ")).andExpect(status().isNotFound());
    }

    private static String body(String email, int quantity) {
        return """
                {"eventId":1,"customerName":"Ada Lovelace","customerEmail":"%s","quantity":%d}
                """.formatted(email, quantity);
    }
}
