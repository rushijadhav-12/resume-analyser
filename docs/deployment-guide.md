# Local & Cloud Deployment Guide

This guide details the steps required to configure, execute, and deploy the Intelligent Candidate Discovery Platform (ICDP) in both local developer environments and cloud hosting providers.

---

## 1. Prerequisites

Ensure you have the following installed on your machine:
* **Java**: JDK 21 (Temurin or OpenJDK recommended)
* **Node.js**: v18 or newer (with `npm` or `yarn`)
* **Maven**: 3.8+ (or use the packaged `mvnw` wrapper)
* **PostgreSQL**: 15+ (Running locally or a Neon/Railway database URI)

---

## 2. Local Environment Setup

### Database Configuration
1. Initialize a PostgreSQL instance.
2. Create a new database named `icdp`:
   ```sql
   CREATE DATABASE icdp;
   ```

### Backend Configuration
1. Navigate to the `backend/` directory.
2. Copy the `.env.example` template to `.env` or set environment variables in your IDE configuration:
   ```bash
   cp ../.env.example .env
   ```
3. Set the required API keys (Gemini API key is mandatory, OpenAI API key is optional for fallback):
   ```env
   GEMINI_API_KEY=your_actual_gemini_key
   ```
4. Run Flyway database migrations and start the Spring Boot app:
   ```bash
   ./mvnw spring-boot:run
   ```
   *The server starts by default on [http://localhost:8080](http://localhost:8080).*

### Frontend Configuration
1. Navigate to the `frontend/` directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy the `.env.example` file:
   ```bash
   cp .env.example .env.local
   ```
4. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   *The frontend starts by default on [http://localhost:5173](http://localhost:5173).*

---

## 3. Production Cloud Deployment

### Backend + Database Deployment on Railway (Recommended)

Railway is highly recommended for Spring Boot + PostgreSQL monorepos due to seamless environment handling and native PostgreSQL add-ons.

#### Step 1: Provision PostgreSQL on Railway
1. Log into your Railway dashboard.
2. Click **New Project** and select **Provision PostgreSQL**.
3. Once active, retrieve the connection URL from the variables tab (e.g., `postgresql://postgres:password@host:port/railway`).

#### Step 2: Deploy Spring Boot Service
1. Create a new service pointing to your GitHub repository and select the subfolder `/backend`.
2. Configure the following environment variables in the Railway dashboard:
   - `SPRING_DATASOURCE_URL` = `jdbc:postgresql://${{Postgres.DATABASE_URL}}`
   - `SPRING_DATASOURCE_USERNAME` = `${{Postgres.POSTGRES_USER}}`
   - `SPRING_DATASOURCE_PASSWORD` = `${{Postgres.POSTGRES_PASSWORD}}`
   - `JWT_SECRET` = `[Your random secure key]`
   - `GEMINI_API_KEY` = `[Your Gemini API Key]`
   - `OPENAI_API_KEY` = `[Your OpenAI API Key]`
3. Deploy. Railway will automatically detect the `pom.xml`, build the JVM jar using Maven, and start the Spring Boot app.

---

### Frontend Deployment on Vercel

Vercel is optimized for static and React Single Page Applications.

#### Step 1: Deploy React Client
1. Log into Vercel and click **Add New Project**.
2. Link your GitHub repository.
3. In the configuration settings, set the **Root Directory** to `frontend`.
4. Configure the Build Command as:
   ```bash
   npm run build
   ```
5. Configure Output Directory:
   ```
   dist
   ```
6. Set the Environment Variables:
   - `VITE_API_URL` = `https://your-backend-railway-url.railway.app/api`
7. Click **Deploy**.

#### Step 2: Configure CORS on Backend
Ensure the backend `CorsConfig.java` has the Vercel app domain in its allowed origins:
```java
// Example backend setup
config.setAllowedOrigins(Arrays.asList("https://your-frontend-vercel-url.vercel.app", "http://localhost:5173"));
```
