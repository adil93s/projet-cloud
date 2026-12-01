package fr.efrei.billetterie.booking.catalog;

/** Le catalogue ne répond pas (panne, délai dépassé ou circuit ouvert par le mesh). */
public class CatalogUnavailableException extends RuntimeException {

    public CatalogUnavailableException(String message, Throwable cause) {
        super(message, cause);
    }
}
