package com.devpath.data.network;

@kotlin.Metadata(mv = {1, 9, 0}, k = 1, xi = 48, d1 = {"\u0000&\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0000\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\u000e\n\u0002\b\u0004\n\u0002\u0010 \n\u0002\u0018\u0002\n\u0000\bf\u0018\u00002\u00020\u0001J\u001e\u0010\u0002\u001a\b\u0012\u0004\u0012\u00020\u00040\u00032\b\b\u0001\u0010\u0005\u001a\u00020\u0006H\u00a7@\u00a2\u0006\u0002\u0010\u0007J\u0014\u0010\b\u001a\b\u0012\u0004\u0012\u00020\u00040\u0003H\u00a7@\u00a2\u0006\u0002\u0010\tJ\u001a\u0010\n\u001a\u000e\u0012\n\u0012\b\u0012\u0004\u0012\u00020\f0\u000b0\u0003H\u00a7@\u00a2\u0006\u0002\u0010\t\u00a8\u0006\r"}, d2 = {"Lcom/devpath/data/network/LearningService;", "", "completeTopic", "Lretrofit2/Response;", "Lcom/devpath/data/network/PerformanceResponse;", "topicId", "", "(Ljava/lang/String;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;", "getPerformance", "(Lkotlin/coroutines/Continuation;)Ljava/lang/Object;", "getTopics", "", "Lcom/devpath/data/network/TopicResponse;", "app_debug"})
public abstract interface LearningService {
    
    @retrofit2.http.GET(value = "api/v1/learning/topics")
    @org.jetbrains.annotations.Nullable()
    public abstract java.lang.Object getTopics(@org.jetbrains.annotations.NotNull()
    kotlin.coroutines.Continuation<? super retrofit2.Response<java.util.List<com.devpath.data.network.TopicResponse>>> $completion);
    
    @retrofit2.http.GET(value = "api/v1/learning/performance")
    @org.jetbrains.annotations.Nullable()
    public abstract java.lang.Object getPerformance(@org.jetbrains.annotations.NotNull()
    kotlin.coroutines.Continuation<? super retrofit2.Response<com.devpath.data.network.PerformanceResponse>> $completion);
    
    @retrofit2.http.POST(value = "api/v1/learning/topics/{topicId}/complete")
    @org.jetbrains.annotations.Nullable()
    public abstract java.lang.Object completeTopic(@retrofit2.http.Path(value = "topicId")
    @org.jetbrains.annotations.NotNull()
    java.lang.String topicId, @org.jetbrains.annotations.NotNull()
    kotlin.coroutines.Continuation<? super retrofit2.Response<com.devpath.data.network.PerformanceResponse>> $completion);
}