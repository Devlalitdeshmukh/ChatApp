# Real-Time Chat Application

A full-featured chat application built with Node.js, Express, MongoDB, React, and Socket.IO.

## Features

### Core Features
- Real-time one-to-many and one-to-one chat system
- User management (Admin panel)
- User profile management
- Professional UI inspired by Microsoft Teams/Skype

### Technical Features
- JWT-based authentication
- Role-based access control
- Real-time communication with WebSockets
- MVC architecture
- Redux for state management
- Responsive design
- Light/Dark mode toggle

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- Socket.IO for real-time communication
- JWT for authentication
- Bcrypt for password hashing

### Frontend
- React.js
- Redux Toolkit for state management
- React Router for navigation
- Socket.IO Client for real-time communication
- CSS Modules for styling

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file based on `.env.example` and configure your environment variables

4. Start the server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

## Project Structure

### Backend
```
backend/
├── config/          # Configuration files
├── controllers/     # Request handlers
├── middleware/      # Custom middleware
├── models/          # Database models
├── routes/          # API routes
├── sockets/         # Socket.IO handlers
├── uploads/         # Uploaded files
├── .env             # Environment variables
├── server.js        # Entry point
└── package.json     # Dependencies
```

### Frontend
```
frontend/
├── public/          # Static assets
├── src/
│   ├── components/  # React components
│   ├── reducers/    # Redux reducers
│   ├── services/    # API and socket services
│   ├── App.js       # Main App component
│   └── index.js     # Entry point
├── .env             # Environment variables
└── package.json     # Dependencies
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user

### Users
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user (Admin only)
- `DELETE /api/users/:id` - Delete user (Admin only)
- `PUT /api/users/profile` - Update own profile
- `PUT /api/users/avatar` - Update profile avatar

### Chats
- `POST /api/chats/send` - Send a message
- `GET /api/chats/:userId` - Get chat history with a user
- `GET /api/chats/search` - Search messages
- `PUT /api/chats/read/:messageId` - Mark message as read

## Socket Events

### Server Emits
- `receive-message` - When a new message is received
- `user-status-changed` - When a user's online status changes
- `user-typing` - When a user starts/stops typing
- `message-read` - When a message is marked as read

### Client Emits
- `join` - When a user connects
- `send-message` - To send a new message
- `typing` - When a user starts typing
- `stop-typing` - When a user stops typing
- `mark-as-read` - To mark a message as read

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## License

This project is licensed under the MIT License.