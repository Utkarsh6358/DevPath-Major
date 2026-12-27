package com.devpath.data.network

import retrofit2.Response
import retrofit2.http.GET
import retrofit2.http.POST
import retrofit2.http.Path

data class TopicResponse(
    val _id: String,
    val title: String,
    val description: String,
    val content: String,
    val order: Int,
    val difficulty: String
)

data class PerformanceResponse(
    val _id: String,
    val user: String,
    val masteryLevel: Int,
    val completedTopics: List<TopicResponse>
)

interface LearningService {
    @GET("api/v1/learning/topics")
    suspend fun getTopics(): Response<List<TopicResponse>>

    @GET("api/v1/learning/performance")
    suspend fun getPerformance(): Response<PerformanceResponse>

    @POST("api/v1/learning/topics/{topicId}/complete")
    suspend fun completeTopic(@Path("topicId") topicId: String): Response<PerformanceResponse>
}
