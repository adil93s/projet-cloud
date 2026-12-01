package fr.efrei.billetterie.booking.catalog;

/** Échec d'un appel au catalogue, déjà classé pour l'API REST. */
public class CatalogException extends RuntimeException {

    public enum Reason { EVENT_NOT_FOUND, NOT_ENOUGH_SEATS, INVALID_REQUEST, UNAVAILABLE }

    private final Reason reason;

    public CatalogException(Reason reason, String message, Throwable cause) {
        super(message, cause);
        this.reason = reason;
    }

    public Reason reason() {
        return reason;
    }
}
