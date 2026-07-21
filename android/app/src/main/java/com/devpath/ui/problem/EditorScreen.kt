package com.devpath.ui.problem

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel

@Composable
fun EditorScreen(viewModel: ProblemViewModel = hiltViewModel()) {
    val uiState by viewModel.uiState.collectAsState()
    val activeProblem = uiState.problems.firstOrNull() // Select first for demo

    Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
        if (uiState.isLoading) {
            CircularProgressIndicator()
            return@Column
        }

        if (activeProblem != null) {
            Text(activeProblem.title, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
            Spacer(modifier = Modifier.height(8.dp))
            Text(activeProblem.description, style = MaterialTheme.typography.bodyMedium)
            Spacer(modifier = Modifier.height(16.dp))

            // Code Editor
            Text("Javascript Editor:", style = MaterialTheme.typography.labelSmall)
            Spacer(modifier = Modifier.height(4.dp))
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f)
                    .background(Color(0xFF1E1E1E), MaterialTheme.shapes.small)
                    .padding(8.dp)
            ) {
                BasicTextField(
                    value = uiState.code,
                    onValueChange = { viewModel.updateCode(it) },
                    modifier = Modifier.fillMaxSize(),
                    textStyle = TextStyle(
                        fontFamily = FontFamily.Monospace,
                        fontSize = 14.sp,
                        color = Color(0xFFD4D4D4)
                    )
                )
            }

            Spacer(modifier = Modifier.height(16.dp))

            Row(horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                Button(onClick = { viewModel.submitCode(activeProblem.id) }, enabled = !uiState.isEvaluating) {
                    if (uiState.isEvaluating) {
                        CircularProgressIndicator(modifier = Modifier.size(20.dp))
                    } else {
                        Text("Run Code")
                    }
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            // Output panel
            uiState.evaluateResult?.let { result ->
                Card(
                    colors = CardDefaults.cardColors(
                        containerColor = if (result.passed) MaterialTheme.colorScheme.primaryContainer else MaterialTheme.colorScheme.errorContainer
                    ),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(12.dp)) {
                        Text("Evaluation Result", fontWeight = FontWeight.Bold)
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(result.output, fontFamily = FontFamily.Monospace)
                        Text("Exec time: ${result.executionTimeMs}ms", style = MaterialTheme.typography.labelSmall)
                    }
                }
            }
        }
    }
}
