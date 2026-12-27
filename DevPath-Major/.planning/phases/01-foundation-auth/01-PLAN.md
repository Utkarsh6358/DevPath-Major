---
wave: 1
depends_on: []
files_modified:
  - backend/package.json
  - backend/server.js
  - backend/models/User.js
  - backend/controllers/authController.js
  - backend/routes/authRoutes.js
  - backend/.env.example
  - android/build.gradle.kts
  - android/app/build.gradle.kts
  - android/app/src/main/AndroidManifest.xml
  - android/app/src/main/java/com/devpath/DevPathApplication.kt
  - android/app/src/main/java/com/devpath/di/AppModule.kt
  - android/app/src/main/java/com/devpath/ui/auth/AuthViewModel.kt
  - android/app/src/main/java/com/devpath/ui/auth/LoginScreen.kt
  - android/app/src/main/java/com/devpath/ui/auth/RegisterScreen.kt
  - android/app/src/main/java/com/devpath/data/network/ApiService.kt
  - android/app/src/main/java/com/devpath/data/repository/AuthRepository.kt
autonomous: true
---

# Phase 1.0: Foundation & Auth

## Goal
Establish Android MVVM+Hilt architecture and a secure Node.js JWT backend.

## Requirements Covered
- **AUTH-01**: Register & login.
- **AUTH-02**: JWT auth management.
- **AUTH-03**: Profile management.
- **ARCH-01**: MVVM + Hilt setup.
- **ARCH-02**: Node.js + Express setup.

## Tasks

### Backend Setup & Auth (Node.js)

```xml
<task>
  <action>
    Initialize standard Express backend inside `backend/`. Generate `package.json` with dependencies (`express, mongoose, jsonwebtoken, bcryptjs, dotenv, cors`).
    Create `.env.example` defining `PORT=3000`, `MONGO_URI=mongodb://localhost:27017/devpath`, `JWT_SECRET=supersecret`.
  </action>
  <read_first>
    - backend/package.json
  </read_first>
  <acceptance_criteria>
    - backend/package.json contains "express" and "mongoose"
    - backend/.env.example contains "JWT_SECRET="
  </acceptance_criteria>
</task>

<task>
  <action>
    Implement Express entrypoint `backend/server.js`. Configure JSON parsing, CORS, connect to MongoDB via Mongoose, and mount auth routes dynamically at `/api/v1/auth`.
  </action>
  <read_first>
    - backend/server.js
  </read_first>
  <acceptance_criteria>
    - backend/server.js contains "app.use('/api/v1/auth', authRoutes)"
  </acceptance_criteria>
</task>

<task>
  <action>
    Implement MongoDB User Schema under `backend/models/User.js`. Define properties: `email` (unique, required), `password` (required, min 6 chars), `name`. Add a mongoose `pre("save")` hook to bcrypt hash the password. Add a schema method to structurally validate password matching.
  </action>
  <read_first>
    - backend/models/User.js
  </read_first>
  <acceptance_criteria>
    - backend/models/User.js contains "bcrypt.hash("
    - backend/models/User.js contains "userSchema.pre('save'"
  </acceptance_criteria>
</task>

<task>
  <action>
    Create auth controllers in `backend/controllers/authController.js`.
    - `register`: Validates input, checks if email exists, saves user, signs JWT with `JWT_SECRET`, returns 201 with `{token, user}`.
    - `login`: Finds user by email, compares bcrypt password, signs JWT, returns 200 with `{token, user}`.
    - `getProfile`: Authenticated route to return user document (requires header).
  </action>
  <read_first>
    - backend/controllers/authController.js
  </read_first>
  <acceptance_criteria>
    - backend/controllers/authController.js contains "jwt.sign("
    - backend/controllers/authController.js exports "register", "login", "getProfile"
  </acceptance_criteria>
</task>

<task>
  <action>
    Register routes in `backend/routes/authRoutes.js`. Define POST `/register`, POST `/login`, and GET `/profile`. Create a lightweight JWT middleware function inside the same file that intercepts GET `/profile` ensuring `Authorization: Bearer <token>` resolves appropriately.
  </action>
  <read_first>
    - backend/routes/authRoutes.js
  </read_first>
  <acceptance_criteria>
    - backend/routes/authRoutes.js contains "router.post('/register'"
    - backend/routes/authRoutes.js contains "req.headers.authorization"
  </acceptance_criteria>
</task>
```

### Android Setup & Architecture (Kotlin)

```xml
<task>
  <action>
    Generate base Android skeletal setup via standard root `build.gradle.kts`. Create project `com.devpath` targeting Android 14 (API 34) inside `android/` directory (simulating an Android Studio structural output).
    Enable Compose and Hilt in `android/app/build.gradle.kts`. Add dependencies for Hilt (`com.google.dagger:hilt-android:2.48`), Retrofit, Jetpack Navigation (`androidx.navigation:navigation-compose`), and Preferences DataStore.
  </action>
  <read_first>
    - android/build.gradle.kts
    - android/app/build.gradle.kts
  </read_first>
  <acceptance_criteria>
    - android/app/build.gradle.kts contains "com.google.dagger"
  </acceptance_criteria>
</task>

<task>
  <action>
    Initialize Hilt integration. Create `android/app/src/main/java/com/devpath/DevPathApplication.kt` annotated with `@HiltAndroidApp`. Reference android:name=".DevPathApplication" within `android/app/src/main/AndroidManifest.xml` application tag.
  </action>
  <read_first>
    - android/app/src/main/java/com/devpath/DevPathApplication.kt
    - android/app/src/main/AndroidManifest.xml
  </read_first>
  <acceptance_criteria>
    - android/app/src/main/java/com/devpath/DevPathApplication.kt contains "@HiltAndroidApp"
    - android/app/src/main/AndroidManifest.xml contains ".DevPathApplication"
  </acceptance_criteria>
</task>

<task>
  <action>
    Establish Network & Storage singletons inside `android/app/src/main/java/com/devpath/di/AppModule.kt`. Expose a Retrofit instance targeting standard Node localhost endpoint. Expose an OkHttp client fitted with an interceptor that dynamically fetches JWT token from DataStore and injects it.
  </action>
  <read_first>
    - android/app/src/main/java/com/devpath/di/AppModule.kt
  </read_first>
  <acceptance_criteria>
    - android/app/src/main/java/com/devpath/di/AppModule.kt contains "@Module"
    - AppModule contains "@Provides" providing Retrofit
  </acceptance_criteria>
</task>

<task>
  <action>
    Create API Contracts and Repository. Define `ApiService.kt` interface with login, register, and profile suspensions. Create `AuthRepository.kt` which depends exclusively on `ApiService` and a DataStore abstraction to login users and persist emitted tokens.
  </action>
  <read_first>
    - android/app/src/main/java/com/devpath/data/network/ApiService.kt
    - android/app/src/main/java/com/devpath/data/repository/AuthRepository.kt
  </read_first>
  <acceptance_criteria>
    - ApiService.kt contains "@POST(\"api/v1/auth/login\")"
    - AuthRepository.kt connects network calls.
  </acceptance_criteria>
</task>

### Android UI Construction (Compose)

```xml
<task>
  <action>
    State Management: Build `AuthViewModel.kt` utilizing `@HiltViewModel`. Handle standard MVI/MVVM logic observing `email` and `password` MutableStateFlows, exposing a UI-state class encapsulating Loading/Error/Success triggers based on `AuthRepository` suspended responses.
  </action>
  <read_first>
    - android/app/src/main/java/com/devpath/ui/auth/AuthViewModel.kt
  </read_first>
  <acceptance_criteria>
    - AuthViewModel.kt compiles and contains "@HiltViewModel" injecting AuthRepository
  </acceptance_criteria>
</task>

<task>
  <action>
    Implement basic UI Screens `LoginScreen.kt` and `RegisterScreen.kt` via Compose. Create simple textfields mapped functionally to the `AuthViewModel`.
  </action>
  <read_first>
    - android/app/src/main/java/com/devpath/ui/auth/LoginScreen.kt
  </read_first>
  <acceptance_criteria>
    - LoginScreen.kt executes "@Composable" layout with OutlinedTextField
  </acceptance_criteria>
</task>
```

## Verification

### must_haves
1. Node backend must execute via npm start/node server.js.
2. Endpoint `POST /api/v1/auth/login` must exchange credentials for a token string.
3. Android structure is cleanly defined and statically valid for compiling under standard Gradle environments.

### Verification Plan
- Execute backend tests hitting Auth endpoints synthetically.
- Run `gradlew build` inside the `android` module effectively testing Android code generation stability.
