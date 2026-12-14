// legacy local-storage event helpers retained for the Phase 1 client.
const STORAGE_KEY = "studysync-events";

// read and persist the event collection in the browser.
export function getEvents(events){
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

export function saveEvents(events){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
}

// find, create, update, and remove local events by their generated ID.
export function getEvent(id){
    return getEvents().find(event => event.id === id);
}

export function addEvent(eventData){
    const events = getEvents();

    const newEvent = {
        ...eventData,
        id: crypto.randomUUID(),
        completed: false
    };

    events.push(newEvent);
    saveEvents(events);

    return newEvent;
}

export function updateEvent(id, updatedData){
    const events = getEvents();

    const updatedEvents = events.map(event => event.id === id ? {...event, ...updatedData, id: event.id} : event);

    saveEvents(updatedEvents);
}

export function deleteEvent(id) {
    const events = getEvents();

    saveEvents(events.filter(event => event.id !== id));
}
