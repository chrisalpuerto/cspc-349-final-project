// Defines readable labels for different event categories.
export const eventTypes = {
  assignment: 'Assignment',
  exam: 'Exam',
  study: 'Study Session',
  personal: 'Personal',
  holiday: 'Holiday'
}

// Returns the display label for an event category.
export function formatEventType(type) {
  return eventTypes[type] || type || ''
}

/* "14:30" -> "2:30 PM"; returns '' when no time is set. */
export function formatEventTime(time) {
  if (!time) return ''
  return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
}
