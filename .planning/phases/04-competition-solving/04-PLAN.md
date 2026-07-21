---
wave: 1
depends_on: ["Phase 1", "Phase 2", "Phase 3"]
files_modified:
  - backend/package.json
  - backend/server.js
  - backend/sockets/battleSocket.js
  - backend/controllers/problemController.js
  - backend/routes/problemRoutes.js
  - android/app/build.gradle.kts
  - android/app/src/main/java/com/devpath/data/network/SocketManager.kt
  - android/app/src/main/java/com/devpath/ui/battle/BattleViewModel.kt
  - android/app/src/main/java/com/devpath/ui/battle/BattleScreen.kt
  - android/app/src/main/java/com/devpath/ui/problem/EditorScreen.kt
  - android/app/src/main/java/com/devpath/ui/problem/BlockProgrammingScreen.kt
  - android/app/src/main/java/com/devpath/ui/problem/ProblemViewModel.kt
autonomous: true
---

# Phase 4: Competition & Solving Plan

## Objective
Enable real-time multiplayer coding competitions (WebSockets) and provide interactive problem-solving environments (Text Editor + visual Block-based Editor).

## Backend Tasks

```xml
<task>
  <action>
    Install `socket.io` in backend (`npm install socket.io`).
    Update `backend/server.js` to initialize an `http` server wrapping Express, configure Socket.IO with CORS, and listen to the HTTP server.
  </action>
  <read_first>
    - backend/package.json
    - backend/server.js
  </read_first>
</task>

<task>
  <action>
    Create `backend/sockets/battleSocket.js` to manage multiplayer logic:
    - Handle `connection` event.
    - Event `joinQueue`: Push user to waiting pool. If pool >= 2 users, map them to a room and emit `matchFound`.
    - Event `progressUpdate`: Broadcast user's typing progress to the opponent in the room.
    - Event `submitSolution`: Declare the user a winner and broadcast `battleOver` to the room.
  </action>
</task>

<task>
  <action>
    Create `backend/controllers/problemController.js` and `backend/routes/problemRoutes.js` to mock standard code evaluations.
    Endpoint: `POST /api/v1/problems/evaluate` -> Accepts `{ code, language, problemId }`.
    Implementation: Delay for 500ms, then randomly return `{ passed: true, output: "Success!" }` or `{ passed: false, error: "Runtime Exception" }` (or base it off simple keyword matching).
    Mount routes in `server.js`.
  </action>
</task>
```

## Android Tasks

```xml
<task>
  <action>
    Add Socket.IO-Client for Android dependency in `android/app/build.gradle.kts`.
    ```kotlin
    implementation("io.socket:socket.io-client:2.1.1")
    ```
  </action>
  <read_first>
    - android/app/build.gradle.kts
  </read_first>
</task>

<task>
  <action>
    Create `android/app/src/main/java/com/devpath/data/network/SocketManager.kt` mapped through Hilt as a Singleton.
    Manage WebSocket connection lifecycle (`connect()`, `disconnect()`), wrap listeners for `matchFound`, `progressUpdate`, `battleOver` inside Kotlin Coroutine Flows.
  </action>
  <read_first>
    - android/app/src/main/java/com/devpath/di/AppModule.kt
  </read_first>
</task>

<task>
  <action>
    Create `BattleViewModel` tying into `SocketManager`. Maintains state for: `isQueued`, `inBattle`, `opponentProgress`, `matchResult`.
    Create `BattleScreen.kt` allowing the user to Queue up. Once matched, it splits the view: top shows the opponent's progress bar (updated via Socket events), bottom shows a basic code editor to solve the prompt. Clicking submit emits `submitSolution`.
  </action>
</task>

<task>
  <action>
    Create `ProblemViewModel` for solo problem solving hitting the REST `/api/v1/problems/evaluate` endpoint.
    Create `EditorScreen.kt` representing a text-based coding challenge. Contains problem description, a monospace `BasicTextField`, and evaluation results panel.
  </action>
</task>

<task>
  <action>
    Create `BlockProgrammingScreen.kt` for visual block building. Use Compose lists and drag-handle idioms (or a simpler list-append metaphor where clicking "Add 'IF' block" adds a composable block to the screen). This fulfills abstract flowchart-style logical evaluation.
  </action>
</task>

<task>
  <action>
    Wire the new `BattleScreen`, `EditorScreen`, and `BlockProgrammingScreen` into `DashboardScreen` tab flows or launch them from Home/Learning paths via `navController`. 
  </action>
  <read_first>
    - android/app/src/main/java/com/devpath/ui/dashboard/DashboardScreen.kt
  </read_first>
</task>
```
