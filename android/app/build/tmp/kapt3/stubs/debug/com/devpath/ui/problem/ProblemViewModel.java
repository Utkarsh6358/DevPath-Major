package com.devpath.ui.problem;

@kotlin.Metadata(mv = {1, 9, 0}, k = 1, xi = 48, d1 = {"\u00004\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0002\n\u0002\u0018\u0002\n\u0002\u0018\u0002\n\u0000\n\u0002\u0018\u0002\n\u0002\b\u0003\n\u0002\u0010\u0002\n\u0002\b\u0002\n\u0002\u0010\u000e\n\u0002\b\u0003\b\u0007\u0018\u00002\u00020\u0001B\u000f\b\u0007\u0012\u0006\u0010\u0002\u001a\u00020\u0003\u00a2\u0006\u0002\u0010\u0004J\b\u0010\f\u001a\u00020\rH\u0002J\u000e\u0010\u000e\u001a\u00020\r2\u0006\u0010\u000f\u001a\u00020\u0010J\u000e\u0010\u0011\u001a\u00020\r2\u0006\u0010\u0012\u001a\u00020\u0010R\u0014\u0010\u0005\u001a\b\u0012\u0004\u0012\u00020\u00070\u0006X\u0082\u0004\u00a2\u0006\u0002\n\u0000R\u000e\u0010\u0002\u001a\u00020\u0003X\u0082\u0004\u00a2\u0006\u0002\n\u0000R\u0017\u0010\b\u001a\b\u0012\u0004\u0012\u00020\u00070\t\u00a2\u0006\b\n\u0000\u001a\u0004\b\n\u0010\u000b\u00a8\u0006\u0013"}, d2 = {"Lcom/devpath/ui/problem/ProblemViewModel;", "Landroidx/lifecycle/ViewModel;", "problemRepository", "Lcom/devpath/data/repository/ProblemRepository;", "(Lcom/devpath/data/repository/ProblemRepository;)V", "_uiState", "Lkotlinx/coroutines/flow/MutableStateFlow;", "Lcom/devpath/ui/problem/ProblemUiState;", "uiState", "Lkotlinx/coroutines/flow/StateFlow;", "getUiState", "()Lkotlinx/coroutines/flow/StateFlow;", "loadProblems", "", "submitCode", "problemId", "", "updateCode", "newCode", "app_debug"})
@dagger.hilt.android.lifecycle.HiltViewModel()
public final class ProblemViewModel extends androidx.lifecycle.ViewModel {
    @org.jetbrains.annotations.NotNull()
    private final com.devpath.data.repository.ProblemRepository problemRepository = null;
    @org.jetbrains.annotations.NotNull()
    private final kotlinx.coroutines.flow.MutableStateFlow<com.devpath.ui.problem.ProblemUiState> _uiState = null;
    @org.jetbrains.annotations.NotNull()
    private final kotlinx.coroutines.flow.StateFlow<com.devpath.ui.problem.ProblemUiState> uiState = null;
    
    @javax.inject.Inject()
    public ProblemViewModel(@org.jetbrains.annotations.NotNull()
    com.devpath.data.repository.ProblemRepository problemRepository) {
        super();
    }
    
    @org.jetbrains.annotations.NotNull()
    public final kotlinx.coroutines.flow.StateFlow<com.devpath.ui.problem.ProblemUiState> getUiState() {
        return null;
    }
    
    private final void loadProblems() {
    }
    
    public final void updateCode(@org.jetbrains.annotations.NotNull()
    java.lang.String newCode) {
    }
    
    public final void submitCode(@org.jetbrains.annotations.NotNull()
    java.lang.String problemId) {
    }
}