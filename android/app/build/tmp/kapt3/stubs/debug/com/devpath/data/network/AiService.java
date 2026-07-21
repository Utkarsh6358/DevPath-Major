package com.devpath.data.network;

@kotlin.Metadata(mv = {1, 9, 0}, k = 1, xi = 48, d1 = {"\u0000*\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0000\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0000\bf\u0018\u00002\u00020\u0001J\u001e\u0010\u0002\u001a\b\u0012\u0004\u0012\u00020\u00040\u00032\b\b\u0001\u0010\u0005\u001a\u00020\u0006H\u00a7@\u00a2\u0006\u0002\u0010\u0007J\u0014\u0010\b\u001a\b\u0012\u0004\u0012\u00020\t0\u0003H\u00a7@\u00a2\u0006\u0002\u0010\nJ\u0014\u0010\u000b\u001a\b\u0012\u0004\u0012\u00020\f0\u0003H\u00a7@\u00a2\u0006\u0002\u0010\n\u00a8\u0006\r"}, d2 = {"Lcom/devpath/data/network/AiService;", "", "generateRoadmap", "Lretrofit2/Response;", "Lcom/devpath/data/network/RoadmapResponse;", "request", "Lcom/devpath/data/network/RoadmapRequest;", "(Lcom/devpath/data/network/RoadmapRequest;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;", "getJobMatches", "Lcom/devpath/data/network/JobMatchResponse;", "(Lkotlin/coroutines/Continuation;)Ljava/lang/Object;", "getRecommendations", "Lcom/devpath/data/network/RecommendationsResponse;", "app_debug"})
public abstract interface AiService {
    
    @retrofit2.http.POST(value = "api/v1/ai/roadmap")
    @org.jetbrains.annotations.Nullable()
    public abstract java.lang.Object generateRoadmap(@retrofit2.http.Body()
    @org.jetbrains.annotations.NotNull()
    com.devpath.data.network.RoadmapRequest request, @org.jetbrains.annotations.NotNull()
    kotlin.coroutines.Continuation<? super retrofit2.Response<com.devpath.data.network.RoadmapResponse>> $completion);
    
    @retrofit2.http.GET(value = "api/v1/ai/recommendations")
    @org.jetbrains.annotations.Nullable()
    public abstract java.lang.Object getRecommendations(@org.jetbrains.annotations.NotNull()
    kotlin.coroutines.Continuation<? super retrofit2.Response<com.devpath.data.network.RecommendationsResponse>> $completion);
    
    @retrofit2.http.GET(value = "api/v1/ai/job-matches")
    @org.jetbrains.annotations.Nullable()
    public abstract java.lang.Object getJobMatches(@org.jetbrains.annotations.NotNull()
    kotlin.coroutines.Continuation<? super retrofit2.Response<com.devpath.data.network.JobMatchResponse>> $completion);
}