package fr.efrei.billetterie.catalog;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties = "spring.grpc.server.port=0")
@AutoConfigureMockMvc
class EventApiTest {

    @Autowired
    MockMvc mvc;

    @Test
    void listeLesEvenementsDuJeuDeDonnees() throws Exception {
        mvc.perform(get("/api/events"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(6))))
                .andExpect(jsonPath("$[0].title").exists());
    }

    @Test
    void filtreParCategorie() throws Exception {
        mvc.perform(get("/api/events").param("category", "THEATRE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].category").value(org.hamcrest.Matchers.everyItem(
                        org.hamcrest.Matchers.is("THEATRE"))));
    }

    @Test
    void evenementInconnuRenvoie404() throws Exception {
        mvc.perform(get("/api/events/999999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.detail").exists());
    }

    @Test
    void creeUnEvenement() throws Exception {
        String body = """
                {"title":"Stand-up EFREI","category":"THEATRE","venue":"Amphi A","city":"Villejuif",
                 "startsAt":"2030-01-15T20:00:00+01:00","priceCents":1000,"totalSeats":120}
                """;
        mvc.perform(post("/api/events").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated())
                .andExpect(header().exists("Location"))
                .andExpect(jsonPath("$.availableSeats").value(120));
    }

    @Test
    void refuseUnEvenementInvalide() throws Exception {
        mvc.perform(post("/api/events").contentType(MediaType.APPLICATION_JSON).content("{\"title\":\"\"}"))
                .andExpect(status().isBadRequest());
    }
}
