package fr.efrei.billetterie.booking.catalog;

/** Le catalogue refuse la demande (événement inconnu, plus assez de places...). */
public class CatalogRejectedException extends RuntimeException {

    public enum Reason { NOT_FOUND, NOT_ENOUGH_SEATS, INVALID }

    private final Reason reason;

    public CatalogRejectedException(Reason reason, String message) {
        super(message);
        this.reason = reason;
    }

    public Reason getReason() {
        return reason;
    }
}
