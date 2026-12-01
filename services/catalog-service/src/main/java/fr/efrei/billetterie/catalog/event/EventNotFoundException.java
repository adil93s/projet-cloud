package fr.efrei.billetterie.catalog.event;

public class EventNotFoundException extends RuntimeException {

    public EventNotFoundException(long id) {
        super("Événement " + id + " introuvable");
    }
}
