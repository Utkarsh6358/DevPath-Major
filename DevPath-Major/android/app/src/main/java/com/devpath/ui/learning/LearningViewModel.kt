package com.devpath.ui.learning

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.devpath.data.network.PerformanceResponse
import com.devpath.data.network.TopicResponse
import com.devpath.data.repository.LearningRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class LearningUiState(
    val isLoading: Boolean = false,
    val topics: List<TopicResponse> = emptyList(),
    val performance: PerformanceResponse? = null,
    val error: String? = null
)

@HiltViewModel
class LearningViewModel @Inject constructor(
    private val learningRepository: LearningRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow(LearningUiState())
    val uiState: StateFlow<LearningUiState> = _uiState.asStateFlow()

    init {
        loadData()
    }

    fun loadData() {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, error = null)

            val topicsResult = learningRepository.getTopics()
            val performanceResult = learningRepository.getPerformance()

            topicsResult.onSuccess { topics ->
                _uiState.value = _uiState.value.copy(topics = topics)
            }.onFailure { e ->
                _uiState.value = _uiState.value.copy(error = e.message)
            }

            performanceResult.onSuccess { performance ->
                _uiState.value = _uiState.value.copy(performance = performance)
            }

            _uiState.value = _uiState.value.copy(isLoading = false)
        }
    }

    fun completeTopic(topicId: String) {
        viewModelScope.launch {
            val result = learningRepository.completeTopic(topicId)
            result.onSuccess { performance ->
                _uiState.value = _uiState.value.copy(performance = performance)
            }.onFailure { e ->
                _uiState.value = _uiState.value.copy(error = e.message)
            }
        }
    }
}
