package fr.efrei.billetterie.catalog.web;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class EventControllerTest {

    @Autowired
    MockMvc mvc;

    @Test
    void listsSeededUpcomingEvents() throws Exception {
        mvc.perform(get("/api/events"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()", greaterThanOrEqualTo(6)))
                .andExpect(jsonPath("$[0].title").exists());
    }

    @Test
    void filtersByCategory() throws Exception {
        mvc.perform(get("/api/events").param("category", "THEATRE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].category").value("THEATRE"));
    }

    @Test
    void unknownEventReturnsProblemDetail() throws Exception {
        mvc.perform(get("/api/events/424242"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void createsEvent() throws Exception {
        String body = """
                {"title":"Stand-up","category":"THEATRE","venue":"Olympia","city":"Paris",
                 "startsAt":"2099-01-01T20:00:00Z","price":25.0,"capacity":100}
                """;
        mvc.perform(post("/api/events").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated())
                .andExpect(header().exists("Location"))
                .andExpect(jsonPath("$.availableSeats").value(100))
                .andExpect(jsonPath("$.soldOut").value(false));
    }

    @Test
    void rejectsInvalidEvent() throws Exception {
        mvc.perform(post("/api/events").contentType(MediaType.APPLICATION_JSON).content("{\"title\":\"\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void exposesKubernetesProbes() throws Exception {
        mvc.perform(get("/actuator/health/liveness")).andExpect(status().isOk());
        mvc.perform(get("/actuator/health/readiness")).andExpect(status().isOk());
    }
}
