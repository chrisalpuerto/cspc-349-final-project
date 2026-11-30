/* Shared event form fields, used by the Add Event modal and the Edit Event page. */
function EventFields({ autoFocus = false, event = {} }) {
  return (
    <>
      <div className="field span-2">
        <label htmlFor="event-title">Event title</label>
        <input
          className="input"
          type="text"
          id="event-title"
          name="title"
          placeholder="Enter event title"
          defaultValue={event.title || ''}
          required
          data-autofocus={autoFocus || undefined}
        />
      </div>
      <div className="field">
        <label htmlFor="event-course">Course <span className="optional">(optional)</span></label>
        <input className="input" type="text" id="event-course" name="course" placeholder="Example: CPSC 349" defaultValue={event.course || ''} />
      </div>
      <div className="field">
        <label htmlFor="event-type">Event type</label>
        <select className="input" id="event-type" name="type" defaultValue={event.type || 'assignment'}>
          <option value="assignment">Assignment</option>
          <option value="exam">Exam</option>
          <option value="study">Study Session</option>
          <option value="personal">Personal</option>
          <option value="holiday">Holiday</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="event-date">Date</label>
        <input className="input" type="date" id="event-date" name="date" defaultValue={event.date || ''} required />
      </div>
      <div className="field">
        <label htmlFor="event-time">Time <span className="optional">(optional)</span></label>
        <input className="input" type="time" id="event-time" name="time" defaultValue={event.time || ""} />
      </div>
      <div className="field span-2">
        <label htmlFor="event-description">Description <span className="optional">(optional)</span></label>
        <textarea className="input" id="event-description" name="description" rows="4" placeholder="Add event details..." defaultValue={event.description || ''}/>
      </div>
    </>
  )
}

export default EventFields
