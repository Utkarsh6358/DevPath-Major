package com.devpath.ui.battle

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.devpath.data.network.SocketManager
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class BattleUiState(
    val isQueued: Boolean = false,
    val inBattle: Boolean = false,
    val roomId: String? = null,
    val problemTitle: String = "",
    val problemDescription: String = "",
    val timeLeft: Int = 120,
    val opponentProgress: Int = 0,
    val opponentLines: Int = 0,
    val executionResult: String? = null,
    val battleOver: Boolean = false,
    val winner: String? = null,
    val reason: String? = null,
    val myCode: String = ""
)

@HiltViewModel
class BattleViewModel @Inject constructor(
    private val socketManager: SocketManager
) : ViewModel() {

    private val _uiState = MutableStateFlow(BattleUiState())
    val uiState: StateFlow<BattleUiState> = _uiState.asStateFlow()

    init {
        // Assume username/userId is accessible; for demo mock it
        socketManager.connect("user_${System.currentTimeMillis()}")

        viewModelScope.launch {
            socketManager.matchFound.collect { data ->
                val room = data.getString("roomId")
                val problem = data.getJSONObject("problem")
                
                _uiState.value = _uiState.value.copy(
                    isQueued = false,
                    inBattle = true,
                    roomId = room,
                    problemTitle = problem.getString("title"),
                    problemDescription = problem.getString("description"),
                    battleOver = false,
                    winner = null,
                    timeLeft = 120,
                    opponentProgress = 0,
                    myCode = ""
                )
            }
        }

        viewModelScope.launch {
            socketManager.timerSync.collect { data ->
                val time = data.getInt("timeLeft")
                _uiState.value = _uiState.value.copy(timeLeft = time)
            }
        }

        viewModelScope.launch {
            socketManager.opponentProgress.collect { data ->
                _uiState.value = _uiState.value.copy(
                    opponentProgress = data.optInt("progress", 0),
                    opponentLines = data.optInt("linesWritten", 0)
                )
            }
        }

        viewModelScope.launch {
            socketManager.battleOver.collect { data ->
                val winnerId = if (data.isNull("winner")) null else data.getString("winner")
                val reason = data.getString("reason")
                _uiState.value = _uiState.value.copy(
                    battleOver = true,
                    inBattle = false,
                    winner = winnerId,
                    reason = reason
                )
            }
        }
    }

    fun joinQueue() {
        _uiState.value = _uiState.value.copy(isQueued = true)
        socketManager.joinQueue("user_${System.currentTimeMillis()}")
    }

    fun leaveQueue() {
        _uiState.value = _uiState.value.copy(isQueued = false)
        socketManager.leaveQueue()
    }

    fun updateMyCode(code: String) {
        _uiState.value = _uiState.value.copy(myCode = code)
        val roomId = _uiState.value.roomId ?: return
        
        // Mock progress calculation via line count
        val lines = code.split("\n").size
        val progress = minOf(lines * 5, 100) // Roughly 20 lines = 100%
        socketManager.sendProgressUpdate(roomId, progress, lines)
    }

    fun submitSolution() {
        val roomId = _uiState.value.roomId ?: return
        socketManager.submitSolution(roomId)
    }

    override fun onCleared() {
        super.onCleared()
        socketManager.leaveQueue()
        socketManager.disconnect()
    }
}
