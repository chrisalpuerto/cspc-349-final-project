// client-side API wrapper and session storage utilities.
const API_URL = "/api";
const SESSION_KEY = 'studysync-session'

// Retrieves the current session and checks whether it has expired.
export function getSession(){
    // expired or malformed sessions are cleared before they reach the UI.
    try{
        const session = JSON.parse(sessionStorage.getItem(SESSION_KEY))
    
        if(!session || Date.now() >= session.expiresAt){
            clearSession()
            return null
        }

        return session

    }

    catch{
        clearSession()
        return null
    }
}

// Saves the user's login information and session expiration.
export function saveSession(user, token) {
    const session = {
        user, token, expiresAt: Date.now() + 60 * 60 * 1000
    }

    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
    return session
}

// Removes the curent session from browser storage.
export function clearSession(){
    sessionStorage.removeItem(SESSION_KEY)
}

// Handles API requests, authentication and server responses.
async function request(endpoint, method = "GET", data, requiresAuth = false){
    // build a consistent fetch request for public and authenticated endpoints.
    const options = {
        method,
        headers: {
            Accept: "application/json"
        }
    }

    // attach the current bearer token when the endpoint requires authentication.
    if(requiresAuth){
        const session = getSession()

        if(!session){
            clearSession()
            window.location.replace('/login')
            throw new Error('Please log in again.')
        }

        options.headers.Authorization = `Bearer ${session.token}`
    }

    if (data !== undefined){
        options.headers["Content-Type"] = "application/json"
        options.body = JSON.stringify(data)
    }

    // normalize JSON responses and convert API failures into usable errors.
    const response = await fetch(`${API_URL}${endpoint}`, options);
    const contentType = response.headers.get("content-type") || "";
    const result = contentType.includes("application/json") ? await response.json() : null;

    if (response.status === 401 && requiresAuth){
        clearSession()
        window.location.replace('/login')
        throw new Error('Session expired. Please log in again.')
    }

    if(!response.ok){
        throw new Error(result?.error || result?.message || `Request failed (${response.status})`);
    }

    if(response.status !== 204 && result == null){
        throw new Error("Unexpected server response");
    }

    return result;
}

// Checks whether the backend server is running.
export function checkHealth(){
    return request("/health");
}

// Checks the backend's connection to the database.
export function checkDatabase(){
    return request("/check-db")
}

// Authenticates the user and saves the returned session.
export async function login(identifier, password){
    const result = await request('/auth/login', 'POST', { username: identifier, password })
    saveSession(result.user, result.token)
    return result.user
}

// Sends the new account information to the backend.
export async function register(username, email, password){
    const result = await request('/auth/sign-up', 'POST', {username, email, password})
    return result.user
}

// Clears the user's current login session.
export function logout() {
    clearSession()
}

// Retrieves the events within a specified date range.
export async function getEvents(start, end){
    const params = new URLSearchParams({start, end});
    const result = await request(`/events?${params.toString()}`, 'GET', undefined, true)
    return result.events
}

// Retrieves an individual event using its ID.
export async function getEvent(id){
    const result = await request(
        `/events/${encodeURIComponent(id)}`,
        'GET',
        undefined,
        true
    )
    return result.event
}

// Sends a request to create a new event.
export async function addEvent(eventData){
    const result = await request(
        '/events',
        'POST',
        eventData,
        true
    )
    return result.event
}

// Sends updated event information to the backend.
export async function updateEvent(id, eventData){
    const result = await request(
        `/events/${encodeURIComponent(id)}`,
        'PATCH',
        eventData,
        true
    )
    return result.event
}

// Sends a request to delete an existing event.
export function deleteEvent(id){
    return request(`/events/${encodeURIComponent(id)}`, "DELETE", undefined, true);
}
