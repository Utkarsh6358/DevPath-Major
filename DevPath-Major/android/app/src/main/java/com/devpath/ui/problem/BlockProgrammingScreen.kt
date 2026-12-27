package com.devpath.ui.problem

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.hilt.navigation.compose.hiltViewModel

data class LogicBlock(val id: String, val type: String, val label: String, val color: Color)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun BlockProgrammingScreen(
    viewModel: ProblemViewModel = hiltViewModel() // Reuse problem VM for evaluation
) {
    var program by remember { mutableStateOf(listOf<LogicBlock>()) }
    var showPalette by remember { mutableStateOf(false) }

    val blockTypes = listOf(
        LogicBlock("1", "CONTROL", "IF Condition", Color(0xFFE6A23C)),
        LogicBlock("2", "LOOP", "WHILE Loop", Color(0xFF67C23A)),
        LogicBlock("3", "ACTION", "FORWARD(1)", Color(0xFF409EFF)),
        LogicBlock("4", "VAR", "LET count = 0", Color(0xFFF56C6C))
    )

    Scaffold(
        floatingActionButton = {
            FloatingActionButton(onClick = { showPalette = true }) {
                Icon(Icons.Default.Add, contentDescription = "Add Block")
            }
        }
    ) { padding ->
        Column(modifier = Modifier.padding(padding).fillMaxSize().padding(16.dp)) {
            Text("Visual Logic Builder", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
            Spacer(modifier = Modifier.height(16.dp))
            
            if (program.isEmpty()) {
                Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                    Text("No blocks yet. Tap + to add logic.", color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            } else {
                LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(program) { block ->
                        BlockItem(block = block) {
                            program = program.filter { it.id != block.id }
                        }
                    }
                }
            }
        }
    }

    if (showPalette) {
        ModalBottomSheet(onDismissRequest = { showPalette = false }) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text("Select Logic Block", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                Spacer(modifier = Modifier.height(16.dp))
                blockTypes.forEach { bt ->
                    Card(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 4.dp)
                            .clickable {
                                program = program + bt.copy(id = System.currentTimeMillis().toString())
                                showPalette = false
                            },
                        colors = CardDefaults.cardColors(containerColor = bt.color)
                    ) {
                        Text(bt.label, modifier = Modifier.padding(16.dp), color = Color.White, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}

@Composable
fun BlockItem(block: LogicBlock, onDelete: () -> Unit) {
    Card(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp),
        colors = CardDefaults.cardColors(containerColor = block.color)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth().padding(16.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(block.label, color = Color.White, fontWeight = FontWeight.Bold)
            IconButton(onClick = onDelete, modifier = Modifier.size(24.dp)) {
                Icon(Icons.Default.Delete, contentDescription = "Delete", tint = Color.White)
            }
        }
    }
}
