package com.devpath.data.network

import io.socket.client.IO
import io.socket.client.Socket
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.asSharedFlow
import org.json.JSONObject
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class SocketManager @Inject constructor() {
    private var socket: Socket? = null

    private val _matchFound = MutableSharedFlow<JSONObject>()
    val matchFound: SharedFlow<JSONObject> = _matchFound.asSharedFlow()

    private val _timerSync = MutableSharedFlow<JSONObject>()
    val timerSync: SharedFlow<JSONObject> = _timerSync.asSharedFlow()

    private val _opponentProgress = MutableSharedFlow<JSONObject>()
    val opponentProgress: SharedFlow<JSONObject> = _opponentProgress.asSharedFlow()

    private val _battleOver = MutableSharedFlow<JSONObject>()
    val battleOver: SharedFlow<JSONObject> = _battleOver.asSharedFlow()

    fun connect(userId: String) {
        if (socket?.connected() == true) return

        try {
            val opts = IO.Options()
            opts.forceNew = true
            // Localhost for emulator
            socket = IO.socket("http://10.0.2.2:3000", opts)

            socket?.on(Socket.EVENT_CONNECT) {
                println("Socket connected!")
            }

            socket?.on("matchFound") { args ->
                if (args.isNotEmpty()) {
                    _matchFound.tryEmit(args[0] as JSONObject)
                }
            }

            socket?.on("timerSync") { args ->
                if (args.isNotEmpty()) {
                    _timerSync.tryEmit(args[0] as JSONObject)
                }
            }

            socket?.on("opponentProgress") { args ->
                if (args.isNotEmpty()) {
                    _opponentProgress.tryEmit(args[0] as JSONObject)
                }
            }

            socket?.on("battleOver") { args ->
                if (args.isNotEmpty()) {
                    _battleOver.tryEmit(args[0] as JSONObject)
                }
            }

            socket?.connect()
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }

    fun joinQueue(userId: String) {
        val data = JSONObject().apply {
            put("userId", userId)
        }
        socket?.emit("joinQueue", data)
    }

    fun leaveQueue() {
        socket?.emit("leaveQueue")
    }

    fun sendProgressUpdate(roomId: String, progress: Int, linesWritten: Int) {
        val data = JSONObject().apply {
            put("roomId", roomId)
            put("progress", progress)
            put("linesWritten", linesWritten)
        }
        socket?.emit("progressUpdate", data)
    }

    fun submitSolution(roomId: String) {
        val data = JSONObject().apply {
            put("roomId", roomId)
        }
        socket?.emit("submitSolution", data)
    }

    fun disconnect() {
        socket?.disconnect()
        socket = null
    }
}
