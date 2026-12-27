# Phase 1: Foundation & Auth Research

## Architectural Approach
This phase establishes the foundational repositories for DevPath:
1. **Android Client (Kotlin)**: Jetpack Compose for UI, MVVM architecture, Hilt for dependency injection, Jetpack Navigation, and Retrofit for API communication. We will use DataStore for session token persistence.
2. **Backend Server (Node.js/Express)**: A highly scalable, unopinionated routing layer that acts as the source of truth for the database and securely proxies LLM requests. It uses JWT for stateless authentication.

## Dependencies & Tooling
*   **Android**:
    *   `androidx.compose.*` (BOM and material3)
    *   `com.google.dagger:hilt-android`
    *   `androidx.navigation:navigation-compose`
    *   `com.squareup.retrofit2:retrofit`
    *   `androidx.datastore:datastore-preferences`
*   **Backend**:
    *   `express`
    *   `mongoose` (for MongoDB object modeling)
    *   `jsonwebtoken` & `bcryptjs`
    *   `dotenv` & `cors`

## Key Patterns
*   **Auth Flow**: Login request -> Backend validates against MongoDB user collection -> Returns signed JWT -> Android saves JWT locally via DataStore.
*   **API Injection**: Retrofit instances are singletons injected by Hilt containing OkHttp interceptors that automatically attach the stored JWT to the `Authorization: Bearer <token>` header of every outbound request.

## Security Constraints
*   Passwords must be salted and hashed (bcrypt) prior to MongoDB storage.
*   JWT secrets must be provided via an `.env` file on the Node backend.
*   API Routes mapping to `/api/v1/user/*` must implement a middleware to verify JWT validity strings.

## Validation Architecture
*   **Android Unit Tests**: Basic viewmodel flow for state transitions (Loading -> Success/Error) using MockK or standard JUnit mocking.
*   **Node Unit Tests**: Test express route returns 201 Created on registration, and 401 Unauthorized for bad JWT logic. (Jest + Supertest).
