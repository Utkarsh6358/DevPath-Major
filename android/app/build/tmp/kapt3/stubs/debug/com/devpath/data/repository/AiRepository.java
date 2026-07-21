package com.devpath.data.repository;

@kotlin.Metadata(mv = {1, 9, 0}, k = 1, xi = 48, d1 = {"\u0000:\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\u000e\n\u0000\n\u0002\u0010\b\n\u0002\b\u0003\n\u0002\u0018\u0002\n\u0002\b\u0003\n\u0002\u0018\u0002\n\u0002\b\u0002\u0018\u00002\u00020\u0001B\u000f\b\u0007\u0012\u0006\u0010\u0002\u001a\u00020\u0003\u00a2\u0006\u0002\u0010\u0004J,\u0010\u0005\u001a\b\u0012\u0004\u0012\u00020\u00070\u00062\u0006\u0010\b\u001a\u00020\t2\u0006\u0010\n\u001a\u00020\u000bH\u0086@\u00f8\u0001\u0000\u00f8\u0001\u0001\u00a2\u0006\u0004\b\f\u0010\rJ\u001c\u0010\u000e\u001a\b\u0012\u0004\u0012\u00020\u000f0\u0006H\u0086@\u00f8\u0001\u0000\u00f8\u0001\u0001\u00a2\u0006\u0004\b\u0010\u0010\u0011J\u001c\u0010\u0012\u001a\b\u0012\u0004\u0012\u00020\u00130\u0006H\u0086@\u00f8\u0001\u0000\u00f8\u0001\u0001\u00a2\u0006\u0004\b\u0014\u0010\u0011R\u000e\u0010\u0002\u001a\u00020\u0003X\u0082\u0004\u00a2\u0006\u0002\n\u0000\u0082\u0002\u000b\n\u0002\b!\n\u0005\b\u00a1\u001e0\u0001\u00a8\u0006\u0015"}, d2 = {"Lcom/devpath/data/repository/AiRepository;", "", "aiService", "Lcom/devpath/data/network/AiService;", "(Lcom/devpath/data/network/AiService;)V", "generateRoadmap", "Lkotlin/Result;", "Lcom/devpath/data/network/RoadmapResponse;", "targetRole", "", "prepTimeWeeks", "", "generateRoadmap-0E7RQCE", "(Ljava/lang/String;ILkotlin/coroutines/Continuation;)Ljava/lang/Object;", "getJobMatches", "Lcom/devpath/data/network/JobMatchResponse;", "getJobMatches-IoAF18A", "(Lkotlin/coroutines/Continuation;)Ljava/lang/Object;", "getRecommendations", "Lcom/devpath/data/network/RecommendationsResponse;", "getRecommendations-IoAF18A", "app_debug"})
public final class AiRepository {
    @org.jetbrains.annotations.NotNull()
    private final com.devpath.data.network.AiService aiService = null;
    
    @javax.inject.Inject()
    public AiRepository(@org.jetbrains.annotations.NotNull()
    com.devpath.data.network.AiService aiService) {
        super();
    }
}