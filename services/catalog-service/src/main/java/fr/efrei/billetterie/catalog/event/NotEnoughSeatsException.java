package fr.efrei.billetterie.catalog.event;

public class NotEnoughSeatsException extends RuntimeException {

    public NotEnoughSeatsException(long id, int requested, int available) {
        super("Plus assez de places pour l'événement " + id
                + " : " + requested + " demandée(s), " + available + " disponible(s)");
    }
}
