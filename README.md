# Uber Clone Microservices Architecture

A full-stack, scalable Uber clone application designed using a modern microservices architecture. This project breaks down the monolithic ride-hailing operations into dedicated, independently deployable services that communicate via a robust message broker.

## 🚀 Architecture Overview

This application consists of a React Frontend and 5 independent backend microservices:

1. **Frontend**: A React.js application using Vite, styled with TailwindCSS, and integrated with the Google Maps API for interactive routing.
2. **Gateway Service** (`port: 3000`): The entry point for all frontend requests. It handles reverse proxy routing, CORS, and hosts the **Socket.io** server. It bridges real-time WebSockets to RabbitMQ.
3. **User Service** (`port: 3001`): Manages rider registration, authentication, and profiles.
4. **Captain Service** (`port: 3002`): Manages driver (captain) registration, vehicle details, real-time location updates, and availability.
5. **Ride Service** (`port: 3003`): The core engine managing the ride lifecycle (creation, fare calculation, acceptance, OTP verification, and completion).
6. **Maps Service** (`port: 3004`): Handles all geospatial operations, distance/time matrices, and autocomplete suggestions via the Google Maps APIs.

### Infrastructure
- **MongoDB**: Used as the primary database for persisting users, captains, and rides.
- **RabbitMQ**: The central nervous system for inter-service asynchronous communication. Services publish events (like `new-ride` or `ride-confirmed`) to queues, which the Gateway consumes to push real-time WebSocket updates to the React client.

---

## 🛠️ Technologies & Stack

### Frontend Architecture
- **React.js (v18)**: Core UI framework.
- **Vite**: Ultra-fast frontend build tool and development server.
- **TailwindCSS**: Utility-first CSS framework for highly responsive and modern styling.
- **GSAP (GreenSock)**: Used for smooth, professional micro-animations and transitions.
- **React Router**: For declarative routing across screens.
- **Socket.io-client**: For establishing a persistent WebSocket connection to receive real-time ride updates.
- **Axios**: Promise-based HTTP client for making API requests to the Gateway.
- **Google Maps JavaScript API**: Renders the interactive map.

### Backend Microservices
- **Node.js & Express.js**: The backbone of all 5 microservices, providing lightweight and fast API routing.
- **Microservices Design Pattern**: Services are fully decoupled by domain (User, Captain, Ride, Maps) ensuring high cohesion and low coupling.
- **API Gateway (express-http-proxy)**: Acts as a single entry point, routing traffic to the correct internal microservice.
- **Socket.io (Server)**: Hosted on the Gateway to maintain stateful WebSocket connections with clients, forwarding events dynamically.
- **JSONWebToken (JWT)**: For stateless, secure authentication across services.
- **Bcrypt**: For cryptographically secure password hashing.
- **Express-Validator**: For strict payload validation and sanitization on incoming requests.

### Infrastructure & Data Layer
- **MongoDB & Mongoose**: NoSQL database and ODM used for high-velocity data writes and geospatial querying (`$geoWithin` and `$centerSphere`).
- **RabbitMQ (amqplib)**: Enterprise message broker. Enables asynchronous, event-driven communication (pub/sub) between microservices without creating tight HTTP dependencies.
- **Docker**: Containerization platform used to reliably host the RabbitMQ and MongoDB instances locally.
- **Concurrently**: Node utility to seamlessly boot up the complex monorepo architecture with a single command.
- **Google Maps APIs**: Geocoding, Distance Matrix, and Places APIs for real-world geospatial intelligence and fare calculation.

---

## ⚙️ Prerequisites

Before you begin, ensure you have the following installed on your machine:
- [Node.js](https://nodejs.org/en/) (v18 or higher recommended)
- [Docker Desktop](https://www.docker.com/products/docker-desktop) (must be running to host RabbitMQ and MongoDB)
- A valid **Google Maps API Key** (with Geocoding, Distance Matrix, and Places APIs enabled).

---

## 🚀 How to Start the Project

### 1. Environment Configuration
Ensure that your `.env` files are correctly set up in the root of the following directories:
- `user/.env`
- `captain/.env`
- `ride/.env`
- `maps/.env` *(Requires your `GOOGLE_MAPS_API` key)*
- `frontend/.env` *(Should contain `VITE_BASE_URL=http://localhost:3000`)*

### 2. Start the Infrastructure (Docker)
Ensure Docker Desktop is open and running. If you are running this project for the first time (or just reinstalled Docker), you need to spin up the RabbitMQ and MongoDB containers. 

Run these two commands in your terminal:

**Start RabbitMQ:**
```bash
docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:3-management
```

**Start MongoDB:**
```bash
docker run -d --name mongodb -p 27017:27017 mongo
```

### 3. Start the Application
To make launching the application as easy as possible, the entire stack (all 5 microservices + the React frontend) is tied to a single command. 

Open a terminal in the root folder (`micro-services-main`) and run:
```bash
npm run dev
```

This command uses `concurrently` to boot up all backend services in the background, start the frontend development server, and stream all their logs into your single terminal window.

### 4. Open the App
Once everything is running, open your browser and navigate to:
👉 **http://localhost:5173**

You can now register a user, register a captain, and test the real-time ride hailing flow!
