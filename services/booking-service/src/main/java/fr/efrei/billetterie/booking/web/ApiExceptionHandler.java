package fr.efrei.billetterie.booking.web;

import fr.efrei.billetterie.booking.booking.BookingNotFoundException;
import fr.efrei.billetterie.booking.catalog.CatalogRejectedException;
import fr.efrei.billetterie.booking.catalog.CatalogUnavailableException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/** Erreurs métier et erreurs du catalogue (gRPC) traduites en application/problem+json. */
@RestControllerAdvice
class ApiExceptionHandler {

    @ExceptionHandler(BookingNotFoundException.class)
    ProblemDetail notFound(BookingNotFoundException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
    }

    @ExceptionHandler(CatalogRejectedException.class)
    ProblemDetail rejected(CatalogRejectedException ex) {
        HttpStatus status = switch (ex.getReason()) {
            case NOT_FOUND -> HttpStatus.NOT_FOUND;
            case NOT_ENOUGH_SEATS -> HttpStatus.CONFLICT;
            case INVALID -> HttpStatus.BAD_REQUEST;
        };
        return ProblemDetail.forStatusAndDetail(status, ex.getMessage());
    }

    @ExceptionHandler(CatalogUnavailableException.class)
    ProblemDetail unavailable(CatalogUnavailableException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.SERVICE_UNAVAILABLE,
                "Le catalogue est momentanément indisponible, réessayez dans quelques secondes.");
        problem.setTitle("Catalogue indisponible");
        return problem;
    }

    @ExceptionHandler(IllegalStateException.class)
    ProblemDetail conflict(IllegalStateException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, ex.getMessage());
    }
}
