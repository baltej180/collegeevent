// API Base URL - automatically detect server URL
const API_BASE_URL = `${window.location.protocol}//${window.location.host}/api`;

// Global variables
let isEditing = false;
let editingEventId = null; 

// DOM Elements
const eventForm = document.getElementById('eventForm');
const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEdit');
const eventsContainer = document.getElementById('eventsContainer');
const searchResult = document.getElementById('searchResult');
const searchId = document.getElementById('searchId');
const searchName = document.getElementById('searchName');
const eventCount = document.getElementById('eventCount');
const loadingIndicator = document.getElementById('loadingIndicator');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadAllEvents();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    eventForm.addEventListener('submit', handleFormSubmit);
    cancelEditBtn.addEventListener('click', cancelEdit);
    
    // Enter key for search
    searchId.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            searchEventById();
        }
    });

    searchName.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            searchEventByName();
        }
    });

    searchName.addEventListener('input', function(e) {
        if (e.target.value === '') {
            loadAllEvents(); // Reset to show all events when n    
        }
    });
}

// Handle form submission (CREATE or UPDATE)
async function handleFormSubmit(e) {
    const operation = isEditing ? 'UPDATE' : 'CREATE';
    e.preventDefault();
    
    const formData = {
        title: document.getElementById('eventTitle').value.trim(),
        date: document.getElementById('eventDate').value,
        time: document.getElementById('eventTime').value,
        location: document.getElementById('eventLocation').value.trim(),
        description: document.getElementById('eventDescription').value.trim()
    };
    
    // Validation
    if (!formData.title || !formData.date || !formData.time || !formData.location) {
        showAlert('Please fill in all required fields!', 'error');
        return;
    }
    
    try {
        showLoading(true);
        
        let response;
        if (isEditing) {
            // UPDATE event
            response = await fetch(`${API_BASE_URL}/events/${editingEventId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });
        } else {
            // CREATE new event
            response = await fetch(`${API_BASE_URL}/events`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });
        }
        
        const result = await response.json();
        
        if (result.success) {
            showAlert(result.message, 'success');
            eventForm.reset();
            cancelEdit();
            loadAllEvents();
        } else {
            showAlert(result.message || 'Operation failed!', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Network error! Please check if the server is running.', 'error');
    } finally {
        showLoading(false);
    }
}

// Load all events (GET all)
async function loadAllEvents() {
    try {
        showLoading(true);
        
        const response = await fetch(`${API_BASE_URL}/events`);
        const result = await response.json();
        
        if (result.success) {
            displayEvents(result.data);
            updateEventCount(result.count);
        } else {
            showAlert('Failed to load events!', 'error');
            eventsContainer.innerHTML = '<div class="empty-state"><h3>Failed to load events</h3></div>';
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Network error! Please check if the server is running.', 'error');
        eventsContainer.innerHTML = '<div class="empty-state"><h3>Server not available</h3><p>Please start the server and try again.</p></div>';
        updateEventCount(0);
    } finally {
        showLoading(false);
    }
}

// Search event by ID (GET by ID)
 async function searchEventById() {
    const id = searchId.value.trim();
    
    if (!id) {
        showAlert('Please enter an event ID!', 'error');
        return;
    }
    
    try {
        showLoading(true);
        
        const response = await fetch(`${API_BASE_URL}/events/${id}`);
        const result = await response.json();
        
        if (result.success) {
            displaySearchResult(result.data);
        } else {
            searchResult.innerHTML = `
                <div class="alert alert-error">
                    ${result.message || 'Event not found!'}
                </div>
            `;
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Network error! Please check if the server is running.', 'error');
    } finally {
        showLoading(false);
    }
}

// Search events by name
async function searchEventByName() {
    const name = searchName.value.trim();
    
    if (!name) {
        loadAllEvents(); // If search is empty, show all events
        return;
    }
    
    try {
        showLoading(true);
        
        const response = await fetch(`${API_BASE_URL}/events?name=${encodeURIComponent(name)}`);
        const result = await response.json();
        
        if (result.success) {
            displayEvents(result.data);
            updateEventCount(result.data.length);
            if (result.data.length === 0) {
                eventsContainer.innerHTML = '<div class="empty-state"><h3>No events found matching your search</h3></div>';
            }
        } else {
            showAlert('Failed to search events!', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Network error! Please check if the server is running.', 'error');
    } finally {
        showLoading(false);
    }
}

// Clear search results
function clearSearch() {
    searchId.value = '';
    searchName.value = '';
    searchResult.innerHTML = '';
    loadAllEvents(); // Reset to show all events
}

// Edit event
function editEvent(eventId) {
    // Find the event in the current display
    const eventCards = document.querySelectorAll('.event-card');
    let eventData = null;
    
    eventCards.forEach(card => {
        if (card.dataset.eventId == eventId) {
            eventData = {
                id: eventId,
                title: card.querySelector('h3').textContent,
                date: card.dataset.date,
                time: card.dataset.time,
                location: card.dataset.location,
                description: card.dataset.description
            };
        }
    });
    
    if (eventData) {
        // Fill form with event data
        document.getElementById('eventTitle').value = eventData.title;
        document.getElementById('eventDate').value = eventData.date;
        document.getElementById('eventTime').value = eventData.time;
        document.getElementById('eventLocation').value = eventData.location;
        document.getElementById('eventDescription').value = eventData.description;
        
        // Set editing state
        isEditing = true;
        editingEventId = eventId;
        formTitle.textContent = 'Edit Event';
        submitBtn.textContent = 'Update Event';
        cancelEditBtn.classList.remove('hidden');
        
        // Scroll to form
        document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
    }
}

// Cancel edit mode
function cancelEdit() {
    isEditing = false;
    editingEventId = null;
    formTitle.textContent = 'Add New Event';
    submitBtn.textContent = 'Add Event';
    cancelEditBtn.classList.add('hidden');
    eventForm.reset();
}

// Delete event
async function deleteEvent(eventId) {
    if (!confirm('Are you sure you want to delete this event?')) {
        return;
    }
    
    try {
        showLoading(true);
        
        const response = await fetch(`${API_BASE_URL}/events/${eventId}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (result.success) {
            showAlert(result.message, 'success');
            loadAllEvents();
        } else {
            showAlert(result.message || 'Failed to delete event!', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        showAlert('Network error! Please check if the server is running.', 'error');
    } finally {
        showLoading(false);
    }
}

// Display events in the container
function displayEvents(events) {
    if (!events || events.length === 0) {
        eventsContainer.innerHTML = `
            <div class="empty-state">
                <h3>No events found</h3>
                <p>Add your first event using the form above!</p>
            </div>
        `;
        return;
    }
    
    const eventsHTML = events.map(event => `
        <div class="event-card" data-event-id="${event.id}" data-date="${event.date}" data-time="${event.time}" data-location="${event.location}" data-description="${event.description}">
            <h3>${escapeHtml(event.title)}</h3>
            <div class="event-details">
                <div class="event-detail">
                    <strong>📅 Date:</strong> ${formatDate(event.date)}
                </div>
                <div class="event-detail">
                    <strong>🕒 Time:</strong> ${formatTime(event.time)}
                </div>
                <div class="event-detail">
                    <strong>📍 Location:</strong> ${escapeHtml(event.location)}
                </div>
                ${event.description ? `
                <div class="event-detail">
                    <strong>📝 Description:</strong> ${escapeHtml(event.description)}
                </div>
                ` : ''}
                <div class="event-detail">
                    <strong>🆔 ID:</strong> ${event.id}
                </div>
            </div>
            <div class="event-actions">
                <button onclick="editEvent(${event.id})" class="btn btn-edit">Edit</button>
                <button onclick="deleteEvent(${event.id})" class="btn btn-delete">Delete</button>
            </div>
        </div>
    `).join('');
    
    eventsContainer.innerHTML = eventsHTML;
}

// Display search result
function displaySearchResult(event) {
    const eventHTML = `
        <div class="event-card" data-event-id="${event.id}" data-date="${event.date}" data-time="${event.time}" data-location="${event.location}" data-description="${event.description}">
            <h3>${escapeHtml(event.title)}</h3>
            <div class="event-details">
                <div class="event-detail">
                    <strong>📅 Date:</strong> ${formatDate(event.date)}
                </div>
                <div class="event-detail">
                    <strong>🕒 Time:</strong> ${formatTime(event.time)}
                </div>
                <div class="event-detail">
                    <strong>📍 Location:</strong> ${escapeHtml(event.location)}
                </div>
                ${event.description ? `
                <div class="event-detail">
                    <strong>📝 Description:</strong> ${escapeHtml(event.description)}
                </div>
                ` : ''}
                <div class="event-detail">
                    <strong>🆔 ID:</strong> ${event.id}
                </div>
            </div>
            <div class="event-actions">
                <button onclick="editEvent(${event.id})" class="btn btn-edit">Edit</button>
                <button onclick="deleteEvent(${event.id})" class="btn btn-delete">Delete</button>
            </div>
        </div>
    `;
    
    searchResult.innerHTML = eventHTML;
}

// Update event count display
function updateEventCount(count) {
    eventCount.textContent = count === 0 ? 'No events' : `${count} event${count === 1 ? '' : 's'}`;
}

// Show loading indicator
function showLoading(show, operation = '') {
    if (show) {
        loadingIndicator.classList.remove('hidden');
        loadingIndicator.setAttribute('data-operation', operation || 'Loading...');
    } else {
        loadingIndicator.classList.add('hidden');
    }
}

// Show alert message
function showAlert(message, type = 'info') {
    // Remove existing alerts
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());
    
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    
    // Insert at the top of the main content
    const main = document.querySelector('main');
    main.insertBefore(alertDiv, main.firstChild);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
    
    // Scroll to alert
    alertDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Format time for display
function formatTime(timeString) {
    const [hours, minutes] = timeString.split(':');
    const date = new Date();
    date.setHours(parseInt(hours), parseInt(minutes));
    return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
    });
}
