package com.devpath.data.repository

import com.devpath.data.network.LearningService
import com.devpath.data.network.PerformanceResponse
import com.devpath.data.network.TopicResponse
import javax.inject.Inject

class LearningRepository @Inject constructor(
    private val learningService: LearningService
) {
    suspend fun getTopics(): Result<List<TopicResponse>> {
        return try {
            val response = learningService.getTopics()
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed to fetch topics: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getPerformance(): Result<PerformanceResponse> {
        return try {
            val response = learningService.getPerformance()
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed to fetch performance: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun completeTopic(topicId: String): Result<PerformanceResponse> {
        return try {
            val response = learningService.completeTopic(topicId)
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed to complete topic: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}
