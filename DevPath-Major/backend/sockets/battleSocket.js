// Waiting pool for matchmaking
let waitingQueue = [];

// Active battles: roomId -> { players: [socketId, socketId], problem, startTime }
const activeBattles = new Map();

// Sample battle problems
const battleProblems = [
    {
        id: 'bp-1',
        title: 'Reverse a String',
        description: 'Write a function that reverses a given string.',
        example: 'Input: "hello" → Output: "olleh"',
        difficulty: 'Easy'
    },
    {
        id: 'bp-2',
        title: 'FizzBuzz',
        description: 'Print numbers 1-20. For multiples of 3 print "Fizz", multiples of 5 print "Buzz", both print "FizzBuzz".',
        example: '1, 2, Fizz, 4, Buzz, ...',
        difficulty: 'Easy'
    },
    {
        id: 'bp-3',
        title: 'Two Sum',
        description: 'Given an array and a target, find two indices whose values sum to the target.',
        example: 'Input: [2,7,11,15], target=9 → Output: [0,1]',
        difficulty: 'Medium'
    }
];

export function initBattleSocket(io) {
    io.on('connection', (socket) => {
        console.log(`[Socket] User connected: ${socket.id}`);

        // ── Join the matchmaking queue ──────────────────────
        socket.on('joinQueue', (data) => {
            const userId = data?.userId || socket.id;
            console.log(`[Queue] ${userId} joining queue`);

            // Prevent duplicate queue entries
            if (waitingQueue.some(w => w.socketId === socket.id)) return;

            waitingQueue.push({ socketId: socket.id, userId });

            // If we have 2+ players, create a match
            if (waitingQueue.length >= 2) {
                const player1 = waitingQueue.shift();
                const player2 = waitingQueue.shift();

                const roomId = `battle_${Date.now()}`;
                const problem = battleProblems[Math.floor(Math.random() * battleProblems.length)];

                // Join both sockets to the room
                const sock1 = io.sockets.sockets.get(player1.socketId);
                const sock2 = io.sockets.sockets.get(player2.socketId);

                if (sock1) sock1.join(roomId);
                if (sock2) sock2.join(roomId);

                activeBattles.set(roomId, {
                    players: [player1, player2],
                    problem,
                    startTime: Date.now()
                });

                // Notify both players
                io.to(roomId).emit('matchFound', {
                    roomId,
                    problem,
                    opponent: {
                        [player1.socketId]: player2.userId,
                        [player2.socketId]: player1.userId
                    }
                });

                console.log(`[Match] Room ${roomId} created: ${player1.userId} vs ${player2.userId}`);

                // Start 120-second countdown timer
                let timeLeft = 120;
                const timer = setInterval(() => {
                    timeLeft--;
                    io.to(roomId).emit('timerSync', { timeLeft });
                    if (timeLeft <= 0) {
                        clearInterval(timer);
                        io.to(roomId).emit('battleOver', {
                            winner: null,
                            reason: 'Time expired'
                        });
                        activeBattles.delete(roomId);
                    }
                }, 1000);

                // Store timer ref for cleanup
                const battle = activeBattles.get(roomId);
                if (battle) battle.timer = timer;
            }
        });

        // ── Broadcast typing/progress updates ──────────────
        socket.on('progressUpdate', (data) => {
            const { roomId, progress, linesWritten } = data;
            socket.to(roomId).emit('opponentProgress', {
                socketId: socket.id,
                progress,
                linesWritten
            });
        });

        // ── Submit solution — declare winner ───────────────
        socket.on('submitSolution', (data) => {
            const { roomId } = data;
            const battle = activeBattles.get(roomId);

            if (!battle) return;

            // Clear the timer
            if (battle.timer) clearInterval(battle.timer);

            const elapsedMs = Date.now() - battle.startTime;

            io.to(roomId).emit('battleOver', {
                winner: socket.id,
                elapsedMs,
                reason: 'Solution submitted'
            });

            activeBattles.delete(roomId);
            console.log(`[Battle] ${socket.id} wins room ${roomId} in ${elapsedMs}ms`);
        });

        // ── Leave queue ────────────────────────────────────
        socket.on('leaveQueue', () => {
            waitingQueue = waitingQueue.filter(w => w.socketId !== socket.id);
        });

        // ── Disconnect cleanup ─────────────────────────────
        socket.on('disconnect', () => {
            waitingQueue = waitingQueue.filter(w => w.socketId !== socket.id);
            console.log(`[Socket] User disconnected: ${socket.id}`);
        });
    });
}
