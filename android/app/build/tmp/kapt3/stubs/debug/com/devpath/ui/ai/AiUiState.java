package com.devpath.ui.ai;

@kotlin.Metadata(mv = {1, 9, 0}, k = 1, xi = 48, d1 = {"\u00004\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0000\n\u0002\u0010\u000b\n\u0002\b\u0003\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\u000e\n\u0002\b\u001b\n\u0002\u0010\b\n\u0002\b\u0002\b\u0086\b\u0018\u00002\u00020\u0001Bk\u0012\b\b\u0002\u0010\u0002\u001a\u00020\u0003\u0012\b\b\u0002\u0010\u0004\u001a\u00020\u0003\u0012\b\b\u0002\u0010\u0005\u001a\u00020\u0003\u0012\n\b\u0002\u0010\u0006\u001a\u0004\u0018\u00010\u0007\u0012\n\b\u0002\u0010\b\u001a\u0004\u0018\u00010\t\u0012\n\b\u0002\u0010\n\u001a\u0004\u0018\u00010\u000b\u0012\n\b\u0002\u0010\f\u001a\u0004\u0018\u00010\r\u0012\n\b\u0002\u0010\u000e\u001a\u0004\u0018\u00010\r\u0012\n\b\u0002\u0010\u000f\u001a\u0004\u0018\u00010\r\u00a2\u0006\u0002\u0010\u0010J\t\u0010\u001c\u001a\u00020\u0003H\u00c6\u0003J\t\u0010\u001d\u001a\u00020\u0003H\u00c6\u0003J\t\u0010\u001e\u001a\u00020\u0003H\u00c6\u0003J\u000b\u0010\u001f\u001a\u0004\u0018\u00010\u0007H\u00c6\u0003J\u000b\u0010 \u001a\u0004\u0018\u00010\tH\u00c6\u0003J\u000b\u0010!\u001a\u0004\u0018\u00010\u000bH\u00c6\u0003J\u000b\u0010\"\u001a\u0004\u0018\u00010\rH\u00c6\u0003J\u000b\u0010#\u001a\u0004\u0018\u00010\rH\u00c6\u0003J\u000b\u0010$\u001a\u0004\u0018\u00010\rH\u00c6\u0003Jo\u0010%\u001a\u00020\u00002\b\b\u0002\u0010\u0002\u001a\u00020\u00032\b\b\u0002\u0010\u0004\u001a\u00020\u00032\b\b\u0002\u0010\u0005\u001a\u00020\u00032\n\b\u0002\u0010\u0006\u001a\u0004\u0018\u00010\u00072\n\b\u0002\u0010\b\u001a\u0004\u0018\u00010\t2\n\b\u0002\u0010\n\u001a\u0004\u0018\u00010\u000b2\n\b\u0002\u0010\f\u001a\u0004\u0018\u00010\r2\n\b\u0002\u0010\u000e\u001a\u0004\u0018\u00010\r2\n\b\u0002\u0010\u000f\u001a\u0004\u0018\u00010\rH\u00c6\u0001J\u0013\u0010&\u001a\u00020\u00032\b\u0010\'\u001a\u0004\u0018\u00010\u0001H\u00d6\u0003J\t\u0010(\u001a\u00020)H\u00d6\u0001J\t\u0010*\u001a\u00020\rH\u00d6\u0001R\u0011\u0010\u0005\u001a\u00020\u0003\u00a2\u0006\b\n\u0000\u001a\u0004\b\u0005\u0010\u0011R\u0011\u0010\u0004\u001a\u00020\u0003\u00a2\u0006\b\n\u0000\u001a\u0004\b\u0004\u0010\u0011R\u0011\u0010\u0002\u001a\u00020\u0003\u00a2\u0006\b\n\u0000\u001a\u0004\b\u0002\u0010\u0011R\u0013\u0010\n\u001a\u0004\u0018\u00010\u000b\u00a2\u0006\b\n\u0000\u001a\u0004\b\u0012\u0010\u0013R\u0013\u0010\u000f\u001a\u0004\u0018\u00010\r\u00a2\u0006\b\n\u0000\u001a\u0004\b\u0014\u0010\u0015R\u0013\u0010\b\u001a\u0004\u0018\u00010\t\u00a2\u0006\b\n\u0000\u001a\u0004\b\u0016\u0010\u0017R\u0013\u0010\u000e\u001a\u0004\u0018\u00010\r\u00a2\u0006\b\n\u0000\u001a\u0004\b\u0018\u0010\u0015R\u0013\u0010\u0006\u001a\u0004\u0018\u00010\u0007\u00a2\u0006\b\n\u0000\u001a\u0004\b\u0019\u0010\u001aR\u0013\u0010\f\u001a\u0004\u0018\u00010\r\u00a2\u0006\b\n\u0000\u001a\u0004\b\u001b\u0010\u0015\u00a8\u0006+"}, d2 = {"Lcom/devpath/ui/ai/AiUiState;", "", "isLoadingRoadmap", "", "isLoadingRecommendations", "isLoadingJobMatches", "roadmap", "Lcom/devpath/data/network/RoadmapResponse;", "recommendations", "Lcom/devpath/data/network/RecommendationsResponse;", "jobMatches", "Lcom/devpath/data/network/JobMatchResponse;", "roadmapError", "", "recommendationsError", "jobMatchesError", "(ZZZLcom/devpath/data/network/RoadmapResponse;Lcom/devpath/data/network/RecommendationsResponse;Lcom/devpath/data/network/JobMatchResponse;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V", "()Z", "getJobMatches", "()Lcom/devpath/data/network/JobMatchResponse;", "getJobMatchesError", "()Ljava/lang/String;", "getRecommendations", "()Lcom/devpath/data/network/RecommendationsResponse;", "getRecommendationsError", "getRoadmap", "()Lcom/devpath/data/network/RoadmapResponse;", "getRoadmapError", "component1", "component2", "component3", "component4", "component5", "component6", "component7", "component8", "component9", "copy", "equals", "other", "hashCode", "", "toString", "app_debug"})
public final class AiUiState {
    private final boolean isLoadingRoadmap = false;
    private final boolean isLoadingRecommendations = false;
    private final boolean isLoadingJobMatches = false;
    @org.jetbrains.annotations.Nullable()
    private final com.devpath.data.network.RoadmapResponse roadmap = null;
    @org.jetbrains.annotations.Nullable()
    private final com.devpath.data.network.RecommendationsResponse recommendations = null;
    @org.jetbrains.annotations.Nullable()
    private final com.devpath.data.network.JobMatchResponse jobMatches = null;
    @org.jetbrains.annotations.Nullable()
    private final java.lang.String roadmapError = null;
    @org.jetbrains.annotations.Nullable()
    private final java.lang.String recommendationsError = null;
    @org.jetbrains.annotations.Nullable()
    private final java.lang.String jobMatchesError = null;
    
    public AiUiState(boolean isLoadingRoadmap, boolean isLoadingRecommendations, boolean isLoadingJobMatches, @org.jetbrains.annotations.Nullable()
    com.devpath.data.network.RoadmapResponse roadmap, @org.jetbrains.annotations.Nullable()
    com.devpath.data.network.RecommendationsResponse recommendations, @org.jetbrains.annotations.Nullable()
    com.devpath.data.network.JobMatchResponse jobMatches, @org.jetbrains.annotations.Nullable()
    java.lang.String roadmapError, @org.jetbrains.annotations.Nullable()
    java.lang.String recommendationsError, @org.jetbrains.annotations.Nullable()
    java.lang.String jobMatchesError) {
        super();
    }
    
    public final boolean isLoadingRoadmap() {
        return false;
    }
    
    public final boolean isLoadingRecommendations() {
        return false;
    }
    
    public final boolean isLoadingJobMatches() {
        return false;
    }
    
    @org.jetbrains.annotations.Nullable()
    public final com.devpath.data.network.RoadmapResponse getRoadmap() {
        return null;
    }
    
    @org.jetbrains.annotations.Nullable()
    public final com.devpath.data.network.RecommendationsResponse getRecommendations() {
        return null;
    }
    
    @org.jetbrains.annotations.Nullable()
    public final com.devpath.data.network.JobMatchResponse getJobMatches() {
        return null;
    }
    
    @org.jetbrains.annotations.Nullable()
    public final java.lang.String getRoadmapError() {
        return null;
    }
    
    @org.jetbrains.annotations.Nullable()
    public final java.lang.String getRecommendationsError() {
        return null;
    }
    
    @org.jetbrains.annotations.Nullable()
    public final java.lang.String getJobMatchesError() {
        return null;
    }
    
    public AiUiState() {
        super();
    }
    
    public final boolean component1() {
        return false;
    }
    
    public final boolean component2() {
        return false;
    }
    
    public final boolean component3() {
        return false;
    }
    
    @org.jetbrains.annotations.Nullable()
    public final com.devpath.data.network.RoadmapResponse component4() {
        return null;
    }
    
    @org.jetbrains.annotations.Nullable()
    public final com.devpath.data.network.RecommendationsResponse component5() {
        return null;
    }
    
    @org.jetbrains.annotations.Nullable()
    public final com.devpath.data.network.JobMatchResponse component6() {
        return null;
    }
    
    @org.jetbrains.annotations.Nullable()
    public final java.lang.String component7() {
        return null;
    }
    
    @org.jetbrains.annotations.Nullable()
    public final java.lang.String component8() {
        return null;
    }
    
    @org.jetbrains.annotations.Nullable()
    public final java.lang.String component9() {
        return null;
    }
    
    @org.jetbrains.annotations.NotNull()
    public final com.devpath.ui.ai.AiUiState copy(boolean isLoadingRoadmap, boolean isLoadingRecommendations, boolean isLoadingJobMatches, @org.jetbrains.annotations.Nullable()
    com.devpath.data.network.RoadmapResponse roadmap, @org.jetbrains.annotations.Nullable()
    com.devpath.data.network.RecommendationsResponse recommendations, @org.jetbrains.annotations.Nullable()
    com.devpath.data.network.JobMatchResponse jobMatches, @org.jetbrains.annotations.Nullable()
    java.lang.String roadmapError, @org.jetbrains.annotations.Nullable()
    java.lang.String recommendationsError, @org.jetbrains.annotations.Nullable()
    java.lang.String jobMatchesError) {
        return null;
    }
    
    @java.lang.Override()
    public boolean equals(@org.jetbrains.annotations.Nullable()
    java.lang.Object other) {
        return false;
    }
    
    @java.lang.Override()
    public int hashCode() {
        return 0;
    }
    
    @java.lang.Override()
    @org.jetbrains.annotations.NotNull()
    public java.lang.String toString() {
        return null;
    }
}