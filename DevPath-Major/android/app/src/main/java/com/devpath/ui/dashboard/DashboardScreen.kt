package com.devpath.ui.dashboard

import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Work
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.navigation.NavDestination.Companion.hierarchy
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.devpath.ui.ai.JobMatchScreen
import com.devpath.ui.ai.RecommendationsScreen
import com.devpath.ui.ai.RoadmapScreen
import com.devpath.ui.learning.LearningScreen
import com.devpath.ui.battle.BattleScreen
import com.devpath.ui.problem.BlockProgrammingScreen
import com.devpath.ui.problem.EditorScreen

sealed class DashboardTab(val route: String, val label: String, val icon: ImageVector) {
    object Home : DashboardTab("home", "Home", Icons.Default.Home)
    object Learning : DashboardTab("learning", "Learn", Icons.Default.MenuBook)
    object Roadmap : DashboardTab("roadmap", "AI Plan", Icons.Default.AutoAwesome)
    object Jobs : DashboardTab("jobs", "Jobs", Icons.Default.Work)
    object Profile : DashboardTab("profile", "Profile", Icons.Default.Person)
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DashboardScreen() {
    val navController = rememberNavController()
    val tabs = listOf(
        DashboardTab.Home,
        DashboardTab.Learning,
        DashboardTab.Roadmap,
        DashboardTab.Jobs,
        DashboardTab.Profile
    )

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("DevPath") },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.primaryContainer,
                    titleContentColor = MaterialTheme.colorScheme.onPrimaryContainer
                )
            )
        },
        bottomBar = {
            NavigationBar {
                val navBackStackEntry by navController.currentBackStackEntryAsState()
                val currentDestination = navBackStackEntry?.destination

                tabs.forEach { tab ->
                    NavigationBarItem(
                        icon = { Icon(tab.icon, contentDescription = tab.label) },
                        label = { Text(tab.label) },
                        selected = currentDestination?.hierarchy?.any { it.route == tab.route } == true,
                        onClick = {
                            navController.navigate(tab.route) {
                                popUpTo(navController.graph.findStartDestination().id) {
                                    saveState = true
                                }
                                launchSingleTop = true
                                restoreState = true
                            }
                        }
                    )
                }
            }
        }
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = DashboardTab.Home.route,
            modifier = Modifier.padding(innerPadding)
        ) {
            composable(DashboardTab.Home.route) { 
                HomeScreen(
                    onNavigateToBattle = { navController.navigate("battle") },
                    onNavigateToEditor = { navController.navigate("editor") },
                    onNavigateToBlocks = { navController.navigate("blocks") }
                ) 
            }
            composable(DashboardTab.Learning.route) { LearningScreen() }
            composable(DashboardTab.Roadmap.route) { RoadmapScreen() }
            composable(DashboardTab.Jobs.route) { JobMatchScreen() }
            composable(DashboardTab.Profile.route) { ProfileScreen() }
            
            // Phase 4 specific routes (not tied to bottom bar)
            composable("battle") { BattleScreen() }
            composable("editor") { EditorScreen() }
            composable("blocks") { BlockProgrammingScreen() }
        }
    }
}
