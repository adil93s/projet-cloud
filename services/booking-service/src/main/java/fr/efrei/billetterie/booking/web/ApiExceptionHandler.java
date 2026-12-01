package fr.efrei.billetterie.booking.web;

import fr.efrei.billetterie.booking.booking.BookingNotFoundException;
import fr.efrei.billetterie.booking.catalog.CatalogException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/** Erreurs métier renvoyées au format RFC 9457 (application/problem+json). */
@RestControllerAdvice
class ApiExceptionHandler {

    @ExceptionHandler(BookingNotFoundException.class)
    ProblemDetail notFound(BookingNotFoundException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler(CatalogException.class)
    ProblemDetail catalog(CatalogException e) {
        HttpStatus status = switch (e.reason()) {
            case EVENT_NOT_FOUND -> HttpStatus.NOT_FOUND;
            case NOT_ENOUGH_SEATS -> HttpStatus.CONFLICT;
            case INVALID_REQUEST -> HttpStatus.BAD_REQUEST;
            case UNAVAILABLE -> HttpStatus.SERVICE_UNAVAILABLE;
        };
        return ProblemDetail.forStatusAndDetail(status, e.getMessage());
    }
}
