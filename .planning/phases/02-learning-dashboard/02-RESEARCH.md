# Phase 2: Learning & Dashboard Research

## Goal
Establish the main Jetpack Compose application architecture (Bottom Navigation) alongside the Node.js MongoDB data schemas to handle "Courses/Topics" and "User Progress".

## Component Architecture
1. **Frontend (Android)**:
   - Needs a `Scaffold` wrapper containing a `NavigationBar`.
   - The `NavHost` must be abstracted inside `DashboardScreen.kt`, creating sub-graphs for `Home`, `Learning`, and `Profile`.
   - Data flows will require `DashboardViewModel` to parse API responses regarding skill progression.

2. **Backend (Node.js)**:
   - **Schema: Topic**: Represents a curriculum unit. Fields: `title`, `description`, `content`, `order`, `difficulty`.
   - **Schema: Performance**: Tracks a User's interaction with Topics. Fields: `user` (ObjectId), `masteryLevel` (Number), `completedTopics` ([ObjectId]).

3. **Data Flow**:
   - `Topic` definitions can be seeded or inserted via endpoints for now.
   - User fetches their `Performance` document. If it doesn't exist, the backend initializes it at 0.
   - As a user reads/clicks through a `Topic`, the client invokes `POST /api/v1/learning/complete/:topicId`.

## Mappings
- **DASH-01**: `androidx.navigation.compose.rememberNavController()`, defining sealed class `Screen(val route: String)`.
- **DASH-02**: Jetpack compose screens `HomeScreen`, `ProfileScreen`.
- **LEARN-01**: `TopicScreen` rendering text/content.
- **LEARN-02**: `Performance` backend tracking.

## Technical Constraints & Considerations
- `Topic` items in Compose can just be a `LazyColumn` of cards.
- The `AuthRepository` created in Phase 1 requires appending custom endpoints referencing a standard `LearningService`.
- Backend endpoints under `/api/v1/learning` must consume the `protect` JWT middleware we built during Phase 1.
