# Phase 4: Competition & Problem Solving — Research

## Goal
Implement a live multiplayer coding battle system utilizing WebSockets, a mock code evaluation pipeline, and a problem-solving UI covering both raw text editing and block-based programming paradigms.

## Architecture Decision: Real-Time Sync & Code Evaluation

1. **WebSockets (Socket.IO)**: 
   - We will use Socket.IO for the Node.js backend. It seamlessly handles connection drops, room-based broadcasting, and event-driven architecture.
   - On Android, `socket.io-client` will handle real-time synchronization of battle timing, scoring, and opponent actions.
2. **Code Evaluation Pipeline**: 
   - To keep v1 simple and avoid complex remote code execution (RCE) sandbox setups, the backend will implement a mocked "test case evaluator." It will evaluate submitted code by checking for simple string structures, or simulate evaluation latency before returning a pass/fail.
3. **Android Client UI**:
   - **Text Editor**: A Jetpack Compose `BasicTextField` customized with monospace fonts acting as our coding environment. 
   - **Block Builder**: A list-based logic builder where users can select predefined commands (e.g., `START`, `MOVE_FORWARD`, `TURN_RIGHT`) to simulate block-based logic construction.
   - **Battle Screen**: Displays a live timer, your progress, opponent's progress, and the integrated editor.

## Feature Breakdown

### COMP-01 & COMP-02: Multiplayer Battles & Timing
- **Flow**: User enters "Battle Queue" → Server pairs 2 users in a Socket.IO Room → Server broadcasts `match_found` with a mock problem → Server emits `timer_sync` every second.
- **Scoring**: First to successfully `submit_solution` wins, broadcasting `battle_over` to the room.

### PROB-01 & PROB-02: Code Editor & Evaluation
- Android UI defines a `ProblemScreen` with problem description, code editor, and "Run" button.
- A REST endpoint or Socket event accepts the code payload and evaluates it against expected outputs. 

### PROB-03: Block-Based Programming
- A separate visual mode where users construct an algorithm. For Android, a drag-and-drop logic using `LazyColumn` or a command palette where users append blocks (e.g., If, While, Print) perfectly addresses this requirement.

## Requirements Coverage
- **COMP-01**: Multiplayer coding battles (Socket.IO Rooms)
- **COMP-02**: Timing & scoring live sync (Socket.IO Events)
- **PROB-01**: Code editor (Compose TextField)
- **PROB-02**: Code evaluation pipeline (Backend Evaluator Mock/Service)
- **PROB-03**: Block-based programming visualization (Compose Logic Builder)
