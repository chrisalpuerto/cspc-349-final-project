// Defines the storage key for locally saved events.
const STORAGE_KEY = "studysync-events";

// Retrieves events from local storage.
export function getEvents(events){
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
}

// Saves the event list to local storage.
export function saveEvents(events){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
}

// Finds a locally stored event using its ID.
export function getEvent(id){
    return getEvents().find(event => event.id === id);
}

// Creates and saves a local event with a unique ID.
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

// Updates an existing locally stored event.
export function updateEvent(id, updatedData){
    const events = getEvents();

    const updatedEvents = events.map(event => event.id === id ? {...event, ...updatedData, id: event.id} : event);

    saveEvents(updatedEvents);
}

// Removes an event from local storage.
export function deleteEvent(id) {
    const events = getEvents();

    saveEvents(events.filter(event => event.id !== id));
}