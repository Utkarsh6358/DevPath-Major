---
wave: 1
depends_on: ["Phase 1"]
files_modified:
  - backend/models/Topic.js
  - backend/models/Performance.js
  - backend/controllers/learningController.js
  - backend/routes/learningRoutes.js
  - backend/server.js
  - android/app/src/main/java/com/devpath/data/network/LearningService.kt
  - android/app/src/main/java/com/devpath/data/repository/LearningRepository.kt
  - android/app/src/main/java/com/devpath/di/AppModule.kt
  - android/app/src/main/java/com/devpath/ui/dashboard/DashboardScreen.kt
  - android/app/src/main/java/com/devpath/ui/dashboard/HomeScreen.kt
  - android/app/src/main/java/com/devpath/ui/dashboard/ProfileScreen.kt
  - android/app/src/main/java/com/devpath/ui/learning/LearningScreen.kt
  - android/app/src/main/java/com/devpath/ui/learning/LearningViewModel.kt
  - android/app/src/main/java/com/devpath/MainActivity.kt
autonomous: true
---

# Phase 2: Learning & Dashboard Plan

## Objective
Create the navigation flow (Dashboard Scaffold) and establish the learning progression metrics in MongoDB.

## Backend Tasks (Node.js)

```xml
<task>
  <action>
    Create `backend/models/Topic.js`. Mongoose schema with `title` (String), `description` (String), `content` (String), `order` (Number), `difficulty` (String).
    Create `backend/models/Performance.js`. Mongoose schema with `user` (ObjectId ref User), `masteryLevel` (Number default 0), `completedTopics` (Array of ObjectId ref Topic).
  </action>
  <read_first>
    - backend/models/User.js
  </read_first>
</task>

<task>
  <action>
    Create `backend/controllers/learningController.js`.
    Implement:
    1. `getTopics`: Returns all topics sorted by `order`.
    2. `getPerformance`: Returns the requesting user's `Performance` document, or creates one if null.
    3. `completeTopic`: Accepts a `topicId` param, adds it to the user's `Performance.completedTopics` array if not already present, and returns the updated document.
    4. `seedTopics`: A utility endpoint to inject array of mock topics.
  </action>
  <read_first>- backend/models/Performance.js</read_first>
</task>

<task>
  <action>
    Create `backend/routes/learningRoutes.js`. Mount endpoints binding the `protect` JWT middleware from `authRoutes.js` (extract the protect middleware to a generic utility or redefine it). For simplicity, export `protect` from `authRoutes.js` or move to `backend/middleware/authMiddleware.js`.
    Update `backend/server.js` to mount `/api/v1/learning`.
  </action>
  <read_first>
    - backend/server.js
  </read_first>
</task>
```

## Frontend Tasks (Android)

```xml
<task>
  <action>
    Refactor Backend Token validation on Android: Move data models to API layers. Create `LearningService.kt` defining `@GET("api/v1/learning/topics")`, `@GET("api/v1/learning/performance")`, and `@POST("api/v1/learning/topics/{id}/complete")`.
    Implement `LearningRepository.kt` interacting with `LearningService`. Inject via `AppModule`.
  </action>
  <read_first>
    - android/app/src/main/java/com/devpath/data/network/ApiService.kt
    - android/app/src/main/java/com/devpath/di/AppModule.kt
  </read_first>
</task>

<task>
  <action>
    Design Dashboard Shell in Compose: `android/app/src/main/java/com/devpath/ui/dashboard/DashboardScreen.kt`. Build a `Scaffold` with a `NavigationBar` (BottomNav) containing 3 tabs (Home, Learning, Profile). Bind it to a nested inner `NavHost`.
  </action>
</task>

<task>
  <action>
    Create Sub-Screens: `HomeScreen.kt` (Welcome text, summary logic placeholders), `ProfileScreen.kt` (Static user data placeholder), and `LearningScreen.kt`.
    Wrap `LearningScreen.kt` in a `@HiltViewModel` `LearningViewModel.kt` that fetches Topics and completion bounds from `LearningRepository`. Render a list (`LazyColumn`) of loaded topics.
  </action>
  <read_first>- android/app/src/main/java/com/devpath/ui/learning/LearningViewModel.kt</read_first>
</task>

<task>
  <action>
    Update `MainActivity.kt` to redirect successfully authenticated users from `LoginScreen`/`RegisterScreen` to `DashboardScreen`. Adjust the root NavHost to branch between `"auth_graph"` and `"dashboard_graph"`.
  </action>
  <read_first>- android/app/src/main/java/com/devpath/MainActivity.kt</read_first>
</task>
```
