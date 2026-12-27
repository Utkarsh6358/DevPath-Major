package com.devpath.data.network

import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.POST

// ── Request Models ──────────────────────────────────────
data class RoadmapRequest(
    val targetRole: String,
    val prepTimeWeeks: Int
)

// ── Roadmap Response Models ─────────────────────────────
data class RoadmapWeek(
    val week: Int,
    val focus: String,
    val topics: List<String>,
    val milestones: String
)

data class RoadmapResponse(
    val role: String,
    val totalWeeks: Int,
    val weeks: List<RoadmapWeek>
)

// ── Recommendations Response Models ─────────────────────
data class SkillGap(
    val skill: String,
    val level: String
)

data class ProblemRecommendation(
    val title: String,
    val difficulty: String,
    val reason: String
)

data class RecommendationsResponse(
    val gaps: List<SkillGap>,
    val recommendations: List<ProblemRecommendation>
)

// ── Job Match Response Models ────────────────────────────
data class JobMatch(
    val role: String,
    val readiness: Int,
    val missingSkills: List<String>,
    val recommendation: String
)

data class JobMatchResponse(
    val matches: List<JobMatch>
)

// ── Retrofit Interface ───────────────────────────────────
interface AiService {
    @POST("api/v1/ai/roadmap")
    suspend fun generateRoadmap(@Body request: RoadmapRequest): Response<RoadmapResponse>

    @GET("api/v1/ai/recommendations")
    suspend fun getRecommendations(): Response<RecommendationsResponse>

    @GET("api/v1/ai/job-matches")
    suspend fun getJobMatches(): Response<JobMatchResponse>
}
