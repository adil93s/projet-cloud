package fr.efrei.billetterie.booking.booking;

public class BookingNotFoundException extends RuntimeException {

    public BookingNotFoundException(String reference) {
        super("Réservation introuvable : " + reference);
    }
}
