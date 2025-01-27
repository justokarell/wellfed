# Freefare

Freefare is a web platform that connects food businesses with nonprofits and individuals to reduce food waste and fight hunger. The platform facilitates food donations while helping businesses maximize tax deductions.

## Features

- **Food Donation Matching**: Connects businesses with excess food to local nonprofits
- **Donation Discovery**: Helps individuals find food donations in their area
- **Tax Deduction Tools**: Assists businesses in maximizing tax benefits from food donations
- **Real-time Notifications**: Alerts users when relevant food donations become available

## Getting Started

### Prerequisites

- Docker and Docker Compose
- PostgreSQL with `uuid-ossp` and `postgis` extensions enabled (if running locally):
  ```sql
  CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
  CREATE EXTENSION IF NOT EXISTS postgis;

### Installation

1. Clone the repository:

2. Navigate to the project directory:
   ```bash
   cd freefare
   ```

3. Build and start the application using Docker Compose:
   ```bash
   docker compose up --build --force-recreate
   ```
4. If you're using an IDE like Intellij, make sure you add the environment variable file in for local developent
   - Run ==> Edit/Configurations...
   - Click Backend Application
   - In the "Build and run" section, click "Modify options", then select "Environment variables"
   - Select the environment variable file

### Application Structure

- **Frontend**: Built with Next.js, located in the `frontend` directory.
- **Backend**: Built with Spring Boot, located in the `backend` directory.
- **Database**: PostgreSQL, configured in the `docker-compose.yml`.

### Accessing the Application

- **Frontend**: Access the Next.js application at `http://localhost:3000`.
- **Backend**: The Spring Boot API is available at `http://localhost:8080`.

### Stopping the Application

To stop the application, run:
```bash
docker compose down
```
