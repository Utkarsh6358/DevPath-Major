package com.devpath.data.repository

import com.devpath.data.network.EvaluateRequest
import com.devpath.data.network.EvaluateResponse
import com.devpath.data.network.ProblemService
import com.devpath.data.network.ProblemResponse
import javax.inject.Inject

class ProblemRepository @Inject constructor(
    private val problemService: ProblemService
) {
    suspend fun getProblems(): Result<List<ProblemResponse>> {
        return try {
            val response = problemService.getProblems()
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed to load problems: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun evaluateCode(code: String, language: String, problemId: String): Result<EvaluateResponse> {
        return try {
            val response = problemService.evaluateCode(EvaluateRequest(code, language, problemId))
            if (response.isSuccessful && response.body() != null) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Evaluation failed: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}
