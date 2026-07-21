package com.devpath.ui.problem

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.devpath.data.network.EvaluateResponse
import com.devpath.data.network.ProblemResponse
import com.devpath.data.repository.ProblemRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class ProblemUiState(
    val isLoading: Boolean = false,
    val isEvaluating: Boolean = false,
    val problems: List<ProblemResponse> = emptyList(),
    val evaluateResult: EvaluateResponse? = null,
    val error: String? = null,
    val code: String = "function solve() {\n  \n}"
)

@HiltViewModel
class ProblemViewModel @Inject constructor(
    private val problemRepository: ProblemRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow(ProblemUiState())
    val uiState: StateFlow<ProblemUiState> = _uiState.asStateFlow()

    init {
        loadProblems()
    }

    private fun loadProblems() {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true)
            val result = problemRepository.getProblems()
            result.onSuccess { list ->
                _uiState.value = _uiState.value.copy(problems = list, isLoading = false)
            }.onFailure { err ->
                _uiState.value = _uiState.value.copy(error = err.message, isLoading = false)
            }
        }
    }

    fun updateCode(newCode: String) {
        _uiState.value = _uiState.value.copy(code = newCode)
    }

    fun submitCode(problemId: String) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isEvaluating = true, evaluateResult = null)
            val result = problemRepository.evaluateCode(
                code = _uiState.value.code,
                language = "javascript",
                problemId = problemId
            )
            result.onSuccess { evalResult ->
                _uiState.value = _uiState.value.copy(evaluateResult = evalResult, isEvaluating = false)
            }.onFailure { err ->
                _uiState.value = _uiState.value.copy(error = err.message, isEvaluating = false)
            }
        }
    }
}
