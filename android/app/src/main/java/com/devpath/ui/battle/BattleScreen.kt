package com.devpath.ui.battle

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.hilt.navigation.compose.hiltViewModel

@Composable
fun BattleScreen(viewModel: BattleViewModel = hiltViewModel()) {
    val uiState by viewModel.uiState.collectAsState()

    Column(modifier = Modifier.fillMaxSize()) {
        when {
            uiState.battleOver -> {
                BattleOverView(uiState, onBack = { /* Need nav out */ })
            }
            uiState.inBattle -> {
                ActiveBattleView(uiState, viewModel)
            }
            uiState.isQueued -> {
                QueueView(onCancel = { viewModel.leaveQueue() })
            }
            else -> {
                LobbyView(onJoin = { viewModel.joinQueue() })
            }
        }
    }
}

@Composable
fun LobbyView(onJoin: () -> Unit) {
    Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text("Multiplayer Battle", style = MaterialTheme.typography.headlineMedium)
        Spacer(modifier = Modifier.height(16.dp))
        Button(onClick = onJoin, modifier = Modifier.size(width = 200.dp, height = 50.dp)) {
            Text("Find Match")
        }
    }
}

@Composable
fun QueueView(onCancel: () -> Unit) {
    Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        CircularProgressIndicator(modifier = Modifier.size(64.dp))
        Spacer(modifier = Modifier.height(24.dp))
        Text("Searching for opponent...", style = MaterialTheme.typography.titleLarge)
        Spacer(modifier = Modifier.height(16.dp))
        OutlinedButton(onClick = onCancel) {
            Text("Cancel")
        }
    }
}

@Composable
fun ActiveBattleView(uiState: BattleUiState, viewModel: BattleViewModel) {
    Column(modifier = Modifier.fillMaxSize().padding(16.dp)) {
        // Top HUD
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                "Time: ${uiState.timeLeft}s",
                style = MaterialTheme.typography.titleMedium,
                color = if (uiState.timeLeft < 30) Color.Red else Color.Unspecified
            )
            Button(onClick = { viewModel.submitSolution() }) {
                Text("Submit")
            }
        }
        
        Spacer(modifier = Modifier.height(8.dp))
        
        // Opponent Progress
        Text("Opponent Progress (${uiState.opponentLines} lines)", style = MaterialTheme.typography.labelMedium)
        LinearProgressIndicator(
            progress = { uiState.opponentProgress / 100f },
            modifier = Modifier.fillMaxWidth().height(8.dp),
            color = MaterialTheme.colorScheme.error
        )

        Spacer(modifier = Modifier.height(16.dp))
        Divider()
        Spacer(modifier = Modifier.height(8.dp))

        // Problem Info
        Text(uiState.problemTitle, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
        Spacer(modifier = Modifier.height(4.dp))
        Text(uiState.problemDescription, style = MaterialTheme.typography.bodyMedium)

        Spacer(modifier = Modifier.height(16.dp))

        // Code Editor
        Text("Your Area:", style = MaterialTheme.typography.labelSmall)
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f)
                .background(MaterialTheme.colorScheme.surfaceVariant, MaterialTheme.shapes.small)
                .padding(8.dp)
        ) {
            BasicTextField(
                value = uiState.myCode,
                onValueChange = { viewModel.updateMyCode(it) },
                modifier = Modifier.fillMaxSize(),
                textStyle = TextStyle(
                    fontFamily = FontFamily.Monospace,
                    fontSize = 14.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            )
        }
    }
}

@Composable
fun BattleOverView(uiState: BattleUiState, onBack: () -> Unit) {
    Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text("Match Ended", style = MaterialTheme.typography.headlineMedium)
        Spacer(modifier = Modifier.height(16.dp))
        val msg = if (uiState.winner == null) "Draw! ${uiState.reason}" else "Winner declared!"
        Text(msg, style = MaterialTheme.typography.titleMedium)
        Spacer(modifier = Modifier.height(24.dp))
        Button(onClick = onBack) {
            Text("Back to Dashboard")
        }
    }
}
