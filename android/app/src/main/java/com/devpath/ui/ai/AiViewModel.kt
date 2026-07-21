package com.devpath.ui.ai

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.devpath.data.network.JobMatchResponse
import com.devpath.data.network.RecommendationsResponse
import com.devpath.data.network.RoadmapResponse
import com.devpath.data.repository.AiRepository
import dagger.hilt.android.lifecycle.HiltViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import javax.inject.Inject

data class AiUiState(
    val isLoadingRoadmap: Boolean = false,
    val isLoadingRecommendations: Boolean = false,
    val isLoadingJobMatches: Boolean = false,
    val roadmap: RoadmapResponse? = null,
    val recommendations: RecommendationsResponse? = null,
    val jobMatches: JobMatchResponse? = null,
    val roadmapError: String? = null,
    val recommendationsError: String? = null,
    val jobMatchesError: String? = null
)

@HiltViewModel
class AiViewModel @Inject constructor(
    private val aiRepository: AiRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow(AiUiState())
    val uiState: StateFlow<AiUiState> = _uiState.asStateFlow()

    fun generateRoadmap(targetRole: String, prepTimeWeeks: Int) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoadingRoadmap = true, roadmapError = null)
            val result = aiRepository.generateRoadmap(targetRole, prepTimeWeeks)
            result.onSuccess { roadmap ->
                _uiState.value = _uiState.value.copy(
                    roadmap = roadmap,
                    isLoadingRoadmap = false
                )
            }.onFailure { e ->
                _uiState.value = _uiState.value.copy(
                    roadmapError = e.message,
                    isLoadingRoadmap = false
                )
            }
        }
    }

    fun loadRecommendations() {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoadingRecommendations = true, recommendationsError = null)
            val result = aiRepository.getRecommendations()
            result.onSuccess { recommendations ->
                _uiState.value = _uiState.value.copy(
                    recommendations = recommendations,
                    isLoadingRecommendations = false
                )
            }.onFailure { e ->
                _uiState.value = _uiState.value.copy(
                    recommendationsError = e.message,
                    isLoadingRecommendations = false
                )
            }
        }
    }

    fun loadJobMatches() {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoadingJobMatches = true, jobMatchesError = null)
            val result = aiRepository.getJobMatches()
            result.onSuccess { jobMatches ->
                _uiState.value = _uiState.value.copy(
                    jobMatches = jobMatches,
                    isLoadingJobMatches = false
                )
            }.onFailure { e ->
                _uiState.value = _uiState.value.copy(
                    jobMatchesError = e.message,
                    isLoadingJobMatches = false
                )
            }
        }
    }

    fun clearRoadmap() {
        _uiState.value = _uiState.value.copy(roadmap = null, roadmapError = null)
    }
}
