# Event Manager

A simple event management application built with Node.js backend and vanilla JavaScript frontend.

## Features

- **GET all events** - View all events in a clean card layout
- **GET event by ID** - Search for specific events by their ID
- **POST new events** - Add new events with title, date, time, location, and description
- **PUT (update) events** - Edit existing events
- **DELETE events** - Remove events with confirmation
- **JSON data storage** - All data is stored in a local JSON file

## Setup and Installation

1. **Install Node.js** (if not already installed)
   - Download from [nodejs.org](https://nodejs.org/)

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```
   
   Or for development with auto-restart:
   ```bash
   npm run dev
   ```

4. **Open your browser**
   - Navigate to `http://localhost:3000`

## API Endpoints

- `GET /api/events` - Get all events
- `GET /api/events/:id` - Get event by ID
- `POST /api/events` - Create new event
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event

## File Structure

```
event-manager/
├── server.js          # Node.js Express server
├── package.json       # Dependencies and scripts
├── events.json        # JSON data storage
└── public/
    ├── index.html     # Main HTML page
    ├── script.js      # Frontend JavaScript
    └── style.css      # Styling
```

## Usage

1. **Add Events**: Fill out the form and click "Add Event"
2. **View Events**: All events are displayed in cards below the form
3. **Search by ID**: Enter an event ID in the search box
4. **Edit Events**: Click the "Edit" button on any event card
5. **Delete Events**: Click the "Delete" button (with confirmation)

## Technologies Used

- **Backend**: Node.js, Express.js
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Data Storage**: JSON file
- **Features**: CORS enabled, Body parser, Static file serving

## Notes

- The server runs on port 3000 by default
- All data is stored in `events.json` file
- The application automatically creates the JSON file if it doesn't exist
- Responsive design works on desktop and mobile devices
