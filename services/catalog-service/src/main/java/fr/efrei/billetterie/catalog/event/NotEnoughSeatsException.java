package fr.efrei.billetterie.catalog.event;

public class NotEnoughSeatsException extends RuntimeException {

    public NotEnoughSeatsException(long eventId, int requested, int available) {
        super("Places insuffisantes pour l'événement %d : %d demandées, %d disponibles"
                .formatted(eventId, requested, available));
    }
}
