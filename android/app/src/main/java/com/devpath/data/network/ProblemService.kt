package com.devpath.data.network

import retrofit2.Response
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.POST
import retrofit2.http.Path

data class ProblemResponse(
    val id: String,
    val title: String,
    val description: String,
    val difficulty: String
)

data class EvaluateRequest(
    val code: String,
    val language: String,
    val problemId: String
)

data class EvaluateResponse(
    val passed: Boolean,
    val output: String,
    val executionTimeMs: Int,
    val language: String
)

interface ProblemService {
    @GET("api/v1/problems")
    suspend fun getProblems(): Response<List<ProblemResponse>>

    @GET("api/v1/problems/{id}")
    suspend fun getProblemById(@Path("id") id: String): Response<ProblemResponse>

    @POST("api/v1/problems/evaluate")
    suspend fun evaluateCode(@Body request: EvaluateRequest): Response<EvaluateResponse>
}
