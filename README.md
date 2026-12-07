Lena Wellness Center Website

A Web-based platform developed for Lena Wellness Center to manage online 
          reservations, 
          membership services and 
          customer communication.

The system includes a public landing page website and an administrative dashboard for managing reservations and memberships.


Technology Stack

The project is built using the following technologies:

- Backend: Node.js with Express.js
- Frontend: React.js
- Database: MySQL
- SMS Integration: Geez SMS Service

System Features

1. Public Website (Landing Page)
- Website  and responsive landing page.
- Information about Lena Wellness Center and its services.
- Gym, spa, and beauty salon service information.
- Membership registration and service details.
- Online reservation functionality.
- Gift package service
- Contact information and customer inquiries.

2. Administration Dashboard
- Secure administrator access (RBAC).
- Reservation management.
- Review and confirm customer reservations.
- Manage customer information.
- Manage membership information and membership types.
- Monitor membership status and renewal dates.
- Manage wellness center services.

3. SMS Notification Integration
The system is integrated with Geez SMS Service to provide automated customer notifications.

SMS functionalities include:
- Reservation confirmation notifications.
- Reservation approval notifications.
- Membership renewal reminders.
- Customer notifications regarding membership expiration.
- Send Tips For Active members
- Automated SMS communication with customers.

4. Membership Management
- Customer membership registration.
- Membership plan management.
- Membership status monitoring.
- Membership expiration tracking.
- Membership renewal notifications through Geez SMS Service.

Project Architecture

The application follows a client-server architecture:


Lena Wellness Center
│
├── frontend/
│   ├── public
│   ├── src
│
│
└── backend/
    ├── config
    ├── controllers
    ├── middleware
    ├── models
    ├── route
    ├── service
    └── utils
    
    
## Installation and Setup

### Prerequisites
- Node.js
- npm
- MySQL Server

### Backend Setup

```bash
cd backend
npm install
```

Configure the database connection and environment variables in your `.env` file.

Start the backend server:

```bash
npm start
```

### Frontend Setup

```bash
cd frontend
npm install
```

Start the React development server:

```bash
npm start
```

## Environment Configuration

Configure the necessary environment variables for database connectivity, application settings, and Geez SMS integration.

## Deployment

The application consists of two independently deployable components:

- **Frontend:** React.js web application.
- **Backend:** Node.js and Express.js REST API.

The backend connects to the MySQL database and communicates with the Geez SMS Service for automated notifications.

## Project Purpose

The Lena Wellness Center Website aims to improve customer engagement, simplify reservation management, automate membership renewal communication, and provide an efficient digital platform for managing wellness center operations.
