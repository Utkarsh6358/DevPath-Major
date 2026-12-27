package com.devpath.ui.dashboard

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp

@Composable
fun HomeScreen(
    onNavigateToBattle: () -> Unit = {},
    onNavigateToEditor: () -> Unit = {},
    onNavigateToBlocks: () -> Unit = {}
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp),
        verticalArrangement = Arrangement.Top,
        horizontalAlignment = Alignment.Start
    ) {
        Text(
            text = "Welcome to DevPath!",
            style = MaterialTheme.typography.headlineMedium,
            fontWeight = FontWeight.Bold
        )
        Spacer(modifier = Modifier.height(8.dp))
        Text(
            text = "Your AI-powered learning companion for software development.",
            style = MaterialTheme.typography.bodyLarge,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        Spacer(modifier = Modifier.height(24.dp))

        Card(
            modifier = Modifier.fillMaxWidth(),
            colors = CardDefaults.cardColors(
                containerColor = MaterialTheme.colorScheme.primaryContainer
            )
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text(
                    text = "Getting Started",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold
                )
                Spacer(modifier = Modifier.height(8.dp))
                Text(
                    text = "Head to the Learning tab to start exploring topics and tracking your progress.",
                    style = MaterialTheme.typography.bodyMedium
                )
            }
        }

        Spacer(modifier = Modifier.height(24.dp))

        Text(
            text = "Problem Solving & Battles",
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.Bold
        )
        Spacer(modifier = Modifier.height(8.dp))

        Button(onClick = onNavigateToBattle, modifier = Modifier.fillMaxWidth()) {
            Text("⚔️ Multiplayer Code Battle")
        }
        Spacer(modifier = Modifier.height(8.dp))
        
        Button(onClick = onNavigateToEditor, modifier = Modifier.fillMaxWidth()) {
            Text("💻 Solo Practice (Editor)")
        }
        Spacer(modifier = Modifier.height(8.dp))
        
        Button(onClick = onNavigateToBlocks, modifier = Modifier.fillMaxWidth()) {
            Text("🧩 Visual Logic Builder")
        }
    }
}
