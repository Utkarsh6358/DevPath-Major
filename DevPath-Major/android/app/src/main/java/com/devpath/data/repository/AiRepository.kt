package com.devpath.data.repository

import com.devpath.data.network.AiService
import com.devpath.data.network.JobMatchResponse
import com.devpath.data.network.RecommendationsResponse
import com.devpath.data.network.RoadmapRequest
import com.devpath.data.network.RoadmapResponse
import javax.inject.Inject

class AiRepository @Inject constructor(
    private val aiService: AiService
) {
    suspend fun generateRoadmap(targetRole: String, prepTimeWeeks: Int): Result<RoadmapResponse> {
        return try {
            val response = aiService.generateRoadmap(RoadmapRequest(targetRole, prepTimeWeeks))
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Roadmap generation failed: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getRecommendations(): Result<RecommendationsResponse> {
        return try {
            val response = aiService.getRecommendations()
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Recommendations failed: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getJobMatches(): Result<JobMatchResponse> {
        return try {
            val response = aiService.getJobMatches()
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Job matching failed: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}
