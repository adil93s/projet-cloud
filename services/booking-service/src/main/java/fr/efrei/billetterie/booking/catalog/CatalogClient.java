package fr.efrei.billetterie.booking.catalog;

/** Port vers le catalogue ; l'implémentation de production passe par gRPC. */
public interface CatalogClient {

    ReservedEvent reserveSeats(long eventId, int quantity, String bookingReference);

    int releaseSeats(long eventId, int quantity, String bookingReference);
}
