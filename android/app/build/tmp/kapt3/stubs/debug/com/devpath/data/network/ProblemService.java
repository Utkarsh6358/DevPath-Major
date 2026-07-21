package com.devpath.data.network;

@kotlin.Metadata(mv = {1, 9, 0}, k = 1, xi = 48, d1 = {"\u00002\n\u0002\u0018\u0002\n\u0002\u0010\u0000\n\u0000\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0010\u000e\n\u0002\b\u0002\n\u0002\u0010 \n\u0002\b\u0002\bf\u0018\u00002\u00020\u0001J\u001e\u0010\u0002\u001a\b\u0012\u0004\u0012\u00020\u00040\u00032\b\b\u0001\u0010\u0005\u001a\u00020\u0006H\u00a7@\u00a2\u0006\u0002\u0010\u0007J\u001e\u0010\b\u001a\b\u0012\u0004\u0012\u00020\t0\u00032\b\b\u0001\u0010\n\u001a\u00020\u000bH\u00a7@\u00a2\u0006\u0002\u0010\fJ\u001a\u0010\r\u001a\u000e\u0012\n\u0012\b\u0012\u0004\u0012\u00020\t0\u000e0\u0003H\u00a7@\u00a2\u0006\u0002\u0010\u000f\u00a8\u0006\u0010"}, d2 = {"Lcom/devpath/data/network/ProblemService;", "", "evaluateCode", "Lretrofit2/Response;", "Lcom/devpath/data/network/EvaluateResponse;", "request", "Lcom/devpath/data/network/EvaluateRequest;", "(Lcom/devpath/data/network/EvaluateRequest;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;", "getProblemById", "Lcom/devpath/data/network/ProblemResponse;", "id", "", "(Ljava/lang/String;Lkotlin/coroutines/Continuation;)Ljava/lang/Object;", "getProblems", "", "(Lkotlin/coroutines/Continuation;)Ljava/lang/Object;", "app_debug"})
public abstract interface ProblemService {
    
    @retrofit2.http.GET(value = "api/v1/problems")
    @org.jetbrains.annotations.Nullable()
    public abstract java.lang.Object getProblems(@org.jetbrains.annotations.NotNull()
    kotlin.coroutines.Continuation<? super retrofit2.Response<java.util.List<com.devpath.data.network.ProblemResponse>>> $completion);
    
    @retrofit2.http.GET(value = "api/v1/problems/{id}")
    @org.jetbrains.annotations.Nullable()
    public abstract java.lang.Object getProblemById(@retrofit2.http.Path(value = "id")
    @org.jetbrains.annotations.NotNull()
    java.lang.String id, @org.jetbrains.annotations.NotNull()
    kotlin.coroutines.Continuation<? super retrofit2.Response<com.devpath.data.network.ProblemResponse>> $completion);
    
    @retrofit2.http.POST(value = "api/v1/problems/evaluate")
    @org.jetbrains.annotations.Nullable()
    public abstract java.lang.Object evaluateCode(@retrofit2.http.Body()
    @org.jetbrains.annotations.NotNull()
    com.devpath.data.network.EvaluateRequest request, @org.jetbrains.annotations.NotNull()
    kotlin.coroutines.Continuation<? super retrofit2.Response<com.devpath.data.network.EvaluateResponse>> $completion);
}