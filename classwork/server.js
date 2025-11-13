const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const os = require('os');

const app = express();
const PORT = process.env.PORT || 3000;
const EVENTS_FILE = path.join(__dirname, 'events.json');

// Get local IP address
function getLocalIP() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            // Skip internal and non-IPv4 addresses
            if (!iface.internal && iface.family === 'IPv4') {
                return iface.address;
            }
        }
    }
    return 'localhost';
}

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Helper function to read events from JSON file
const readEvents = () => {
    try {
        if (!fs.existsSync(EVENTS_FILE)) {
            fs.writeFileSync(EVENTS_FILE, '[]');
        }
        const data = fs.readFileSync(EVENTS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading events:', error);
        return [];
    }
};

// Helper function to write events to JSON file
const writeEvents = (events) => {
    try {
        fs.writeFileSync(EVENTS_FILE, JSON.stringify(events, null, 2));
        return true;
    } catch (error) {
        console.error('Error writing events:', error);
        return false;
    }
};

// Helper function to generate unique ID
const generateId = (events) => {
    if (events.length === 0) return 1;
    return Math.max(...events.map(event => event.id)) + 1;
};

// Routes
// GET events by title (search by name)
app.get('/api/events/search', (req, res) => {
    try {
        const { title } = req.query;
        if (!title) {
            return res.status(400).json({
                success: false,
                message: 'Missing title query parameter'
            });
        }
        const events = readEvents();
        // Case-insensitive search
        const matched = events.filter(e => e.title.toLowerCase().includes(title.toLowerCase()));
        res.json({
            success: true,
            data: matched,
            count: matched.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error searching events',
            error: error.message
        });
    }
});

// GET all events
app.get('/api/events', (req, res) => {
    try {
        const events = readEvents();
        res.json({
            success: true,
            data: events,
            count: events.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching events',
            error: error.message
        });
    }
});

// GET event by ID
app.get('/api/events/:id', (req, res) => {
    try {
        const events = readEvents();
        const eventId = parseInt(req.params.id);
        const event = events.find(e => e.id === eventId);
        
        if (!event) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }
        
        res.json({
            success: true,
            data: event
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching event',
            error: error.message
        });
    }
});

// POST new event
app.post('/api/events', (req, res) => {
    try {
        const { title, date, time, location, description } = req.body;
        
        // Validation
        if (!title || !date || !time || !location) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: title, date, time, location'
            });
        }
        
        const events = readEvents();
        const newEvent = {
            id: generateId(events),
            title,
            date,
            time,
            location,
            description: description || '',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        events.push(newEvent);
        
        if (writeEvents(events)) {
            res.status(201).json({
                success: true,
                message: 'Event created successfully',
                data: newEvent
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Error saving event'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating event',
            error: error.message
        });
    }
});

// PUT update event
app.put('/api/events/:id', (req, res) => {
    try {
        const eventId = parseInt(req.params.id);
        const { title, date, time, location, description } = req.body;
        
        // Validation
        if (!title || !date || !time || !location) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: title, date, time, location'
            });
        }
        
        const events = readEvents();
        const eventIndex = events.findIndex(e => e.id === eventId);
        
        if (eventIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }
        
        // Update event
        events[eventIndex] = {
            ...events[eventIndex],
            title,
            date,
            time,
            location,
            description: description || '',
            updatedAt: new Date().toISOString()
        };
        
        if (writeEvents(events)) {
            res.json({
                success: true,
                message: 'Event updated successfully',
                data: events[eventIndex]
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Error updating event'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating event',
            error: error.message
        });
    }
});

// DELETE event
app.delete('/api/events/:id', (req, res) => {
    try {
        const eventId = parseInt(req.params.id);
        const events = readEvents();
        const eventIndex = events.findIndex(e => e.id === eventId);
        
        if (eventIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Event not found'
            });
        }
        
        const deletedEvent = events.splice(eventIndex, 1)[0];
        
        if (writeEvents(events)) {
            res.json({
                success: true,
                message: 'Event deleted successfully',
                data: deletedEvent
            });
        } else {
            res.status(500).json({
                success: false,
                message: 'Error deleting event'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting event',
            error: error.message
        });
    }
});

// Serve the main HTML file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
const localIP = getLocalIP();
app.listen(PORT, '0.0.0.0', () => {
    console.log('\nEvent Manager is running on:');
    console.log(`- Local:   http://localhost:${PORT}`);
    console.log(`- Network: http://${localIP}:${PORT}`);
    console.log('\nShare the network URL with others on your local network to let them add events!');
    console.log('\nAPI endpoints:');
    console.log('  GET    /api/events       - Get all events');
    console.log('  GET    /api/events/:id   - Get event by ID');
    console.log('  POST   /api/events       - Create new event');
    console.log('  PUT    /api/events/:id   - Update event');
    console.log('  DELETE /api/events/:id   - Delete event');
});

module.exports = app;
