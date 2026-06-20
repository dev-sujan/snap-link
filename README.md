# SnapLink - Real-Time URL Shortener & Analytics

SnapLink is a high-performance, secure URL Shortener and click analytics platform. It dynamically shrinks long links into **exactly 6-character alphanumeric short codes** using Base62 conversion mapped to database sequence offsets.

Built with **Java Spring Boot** (in-memory H2 database, schema initializers, Spring Data JPA) and **React** (Vite, Glassmorphism CSS layout).

---

## 🏗️ System Design

```mermaid
graph TD
    User[Client Browser] -->|1. Submit Long URL| POST[POST /api/shorten]
    POST -->|2. Generate ID| DB[(H2 In-Memory DB)]
    DB -->|3. ID = 916132832| POST
    POST -->|4. Base62 Encode| Code[Short Code: bKKKKK]
    User -->|5. Click short link| REDIRECT[GET /bKKKKK]
    REDIRECT -->|6. Log Click & Verify Expiration| DB
    REDIRECT -->|7. HTTP 302 Location Header| User
```

---

## ✨ Features

- **Guaranteed 6-Character Codes**: Offsets the database primary key sequence to start at $916,132,832$ ($62^5$). This mathematically ensures every shortened code generated is exactly 6 characters.
- **Accurate Click Analytics**: Utilizes HTTP **302 Temporary Redirect** status codes to force the client browser to hit the backend server on every click, allowing accurate tracking of link visits.
- **Expiration Policies (TTL)**: Supports setting custom link expiration timelines (e.g. 1 Day, 7 Days, 30 Days, or Never Expire).
- **Interactive Console Dashboard**: Sleek React interface displaying shortened URL statistics, creation dates, click counts, and quick copy-to-clipboard utilities.
- **Translucent Glassmorphic UI**: High-end styling utilizing modern dark variables, blurred frosted backdrops, and active neon glows.

---

## 📂 Project Structure

```text
url-shortener/
├── backend/                  # Spring Boot Application
│   ├── src/main/java/com/urlshortener/backend/
│   │   ├── controller/      # REST API Controllers (Shorten & Redirect)
│   │   ├── model/           # Database Entities (UrlMapping)
│   │   ├── repository/      # JPA Repositories
│   │   ├── service/         # URL logic and redirection tracking
│   │   └── Base62Encoder.java # Alphanumeric encoder
│   ├── src/main/resources/
│   │   ├── application.properties # H2 configuration and settings
│   │   └── schema.sql       # Script setting the auto-increment starting offset
│   └── pom.xml              # Maven dependencies
│
└── frontend/                 # React Application (Vite)
    ├── src/
    │   ├── App.jsx          # Dashboard client core
    │   ├── index.css        # Premium Glassmorphism styling sheet
    │   └── main.jsx         # Bootstrapping React
    ├── index.html           # HTML Page templates with SEO meta tags
    └── package.json         # Node package configuration
```

---

## 🚀 Setup & Run Instructions

### Prerequisites
- **Java JDK 17 or higher** (JDK 25 compatible)
- **Node.js** (v22+) and **npm**

### Step 1: Start the Backend Server
1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Run the server using Maven:
   - On Windows:
     ```cmd
     .\mvnw.cmd spring-boot:run
     ```
   - On Linux / macOS:
     ```bash
     chmod +x mvnw
     ./mvnw spring-boot:run
     ```
3. The server runs on **`http://localhost:8080`**.
4. Access the H2 web console at `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:mem:urlshortener`, Username: `sa`, no password).

### Step 2: Start the Frontend UI
1. Navigate to the `frontend/` directory:
   ```bash
   cd ../frontend
   ```
2. Run the development server:
   ```bash
   npm run dev
   ```
3. Open **`http://localhost:5173`** in your browser.

---

## 🔌 API Documentation

### Shorten URL
- **URL**: `POST /api/shorten`
- **Request Body**:
  ```json
  {
    "originalUrl": "https://www.google.com/search?q=springboot",
    "ttlDays": 7
  }
  ```
- **Response**:
  ```json
  {
    "id": 916132832,
    "originalUrl": "https://www.google.com/search?q=springboot",
    "shortCode": "bKKKKK",
    "createdAt": "2026-06-20T21:40:00",
    "expiresAt": "2026-06-27T21:40:00",
    "clickCount": 0
  }
  ```

### Redirect Short Link
- **URL**: `GET /{shortCode}` (e.g. `GET /bKKKKK`)
- **Action**: Increments the click count, checks for TTL expiration (deletes if expired), and performs an HTTP 302 redirect.

### Click Analytics
- **URL**: `GET /api/analytics/{shortCode}` (e.g. `GET /api/analytics/bKKKKK`)
- **Response**: Returns the complete `UrlMapping` JSON including click count, creation/expiry details, and original URL.
