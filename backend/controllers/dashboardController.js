import UserProfile from '../models/UserProfile.js';

const tracks = {
    frontend: {
        name: 'Frontend Development',
        roleTarget: 'junior frontend role',
        skills: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Accessibility'],
        roadmap: ['HTML/CSS depth', 'TypeScript UI state', 'React patterns', 'API integration', 'Performance and accessibility'],
        projects: ['Portfolio dashboard', 'Component library', 'API-backed coding tracker']
    },
    backend: {
        name: 'Backend Development',
        roleTarget: 'junior backend role',
        skills: ['Node.js', 'Express', 'MongoDB', 'SQL', 'JWT', 'System Design'],
        roadmap: ['Node.js fundamentals', 'REST APIs', 'Databases', 'Authentication', 'Caching and queues', 'System design basics'],
        projects: ['Auth service', 'Job board API', 'Realtime game analytics API']
    },
    fullstack: {
        name: 'Full Stack',
        roleTarget: 'junior full-stack role',
        skills: ['TypeScript', 'React', 'Node.js', 'Databases', 'Testing', 'Deployment'],
        roadmap: ['Frontend systems', 'Backend APIs', 'Auth and security', 'Testing', 'Deployment', 'Observability'],
        projects: ['SaaS dashboard', 'Learning platform', 'Realtime coding battle app']
    },
    aiml: {
        name: 'AI/ML',
        roleTarget: 'AI/ML internship',
        skills: ['Python', 'Pandas', 'Scikit-learn', 'Prompting', 'Evaluation', 'RAG'],
        roadmap: ['Python data stack', 'Supervised learning', 'Model metrics', 'LLM apps', 'Evaluation and iteration'],
        projects: ['Resume analyzer', 'Challenge recommender', 'RAG study assistant']
    },
    devops: {
        name: 'DevOps',
        roleTarget: 'cloud or DevOps internship',
        skills: ['Linux', 'Docker', 'CI/CD', 'Cloud', 'Monitoring', 'Scripting'],
        roadmap: ['Linux and shell', 'Docker basics', 'CI/CD pipelines', 'Cloud deploys', 'Monitoring and incidents'],
        projects: ['Containerized API', 'Deployable dashboard', 'Observability starter kit']
    }
};

const fallbackTrack = tracks.frontend;

const clamp = (value, min, max) => Math.min(max, Math.max(min, Math.round(value)));

const getProfile = async (userId) => {
    return UserProfile.findOneAndUpdate(
        { user: userId },
        { $setOnInsert: { user: userId } },
        { new: true, upsert: true }
    );
};

const getTrack = (interestArea) => tracks[interestArea] || fallbackTrack;

const calculateSkillScore = (profile) => {
    const resume = profile.resumeInsights || {};
    const analytics = profile.analytics || {};
    
    // If we have a real AI-generated resume score, blend it in
    let resumeSignal = 0;
    if (resume.resume_score > 0) {
        resumeSignal = resume.resume_score * 0.4; // 40% weight to AI resume score
    } else {
        resumeSignal = Math.min(28, (resume.skills?.length || 0) * 4 + (resume.projects?.length || 0) * 5);
    }
    
    const gameSignal = Math.min(42, (analytics.accuracy || 0) * 0.24 + (analytics.solvedCount || 0) * 4 + (analytics.streak || 0) * 2);
    
    const level = profile.preferences?.experienceLevel;
    const levelSignal = level === 'advanced' ? 22 : level === 'intermediate' ? 14 : 6;
    const paceSignal = Math.min(8, (profile.preferences?.weeklyHours || 6) * 0.6);
    
    return clamp(resumeSignal + gameSignal + levelSignal + paceSignal, 8, 98);
};

const calculateReadiness = (profile) => {
    // If we have an AI-calculated industry readiness score, use it as baseline
    if (profile.resumeInsights && profile.resumeInsights.industry_readiness_score > 0) {
        const aiScore = profile.resumeInsights.industry_readiness_score;
        const gameBonus = (profile.analytics?.accuracy || 0) * 0.15;
        return clamp(aiScore + gameBonus, 5, 98);
    }

    const track = getTrack(profile.preferences?.interestArea);
    const known = new Set([...(profile.resumeInsights?.skills || []), ...(profile.resumeInsights?.technologies || [])].map((item) => item.toLowerCase()));
    const coverage = track.skills.filter((skill) => known.has(skill.toLowerCase())).length / track.skills.length;
    return clamp(calculateSkillScore(profile) * 0.62 + coverage * 28 + (profile.analytics?.accuracy || 0) * 0.1, 5, 96);
};

const scoreRank = (xp) => {
    if (xp >= 2500) return 'Diamond Builder';
    if (xp >= 1400) return 'Platinum Solver';
    if (xp >= 700) return 'Gold Debugger';
    if (xp >= 250) return 'Silver Coder';
    if (xp > 0) return 'Bronze Starter';
    return 'Unranked';
};

export const getPersonalizedDashboard = async (req, res) => {
    try {
        const profile = await getProfile(req.user.id);
        const track = getTrack(profile.preferences?.interestArea);
        const readiness = calculateReadiness(profile);
        const skillScore = calculateSkillScore(profile);
        const known = new Set([...(profile.resumeInsights?.skills || []), ...(profile.resumeInsights?.technologies || [])].map((item) => item.toLowerCase()));
        // Extract weak areas from AI analysis if available, else fallback
        let weakAreas = profile.resumeInsights?.weaknesses || [];
        if (!weakAreas.length) {
             weakAreas = track.skills.filter((skill) => !known.has(skill.toLowerCase())).slice(0, 4);
        }

        res.json({
            aiPowered: !!profile.lastAiAnalysis,
            track,
            skillScore,
            readiness,
            confidence: clamp((readiness + (profile.resumeInsights?.confidence || 0) + (profile.analytics?.accuracy || 0)) / 3, 10, 96),
            weakAreas: weakAreas.slice(0, 4),
            roadmap: profile.resumeInsights?.learning_roadmap?.length ? profile.resumeInsights.learning_roadmap : track.roadmap,
            projects: profile.resumeInsights?.suggested_projects?.length ? profile.resumeInsights.suggested_projects : track.projects,
            nextObjectives: [
                `Finish one ${track.name.toLowerCase()} challenge this week.`,
                `Improve ${weakAreas[0] || track.skills[0]} with focused practice.`,
                'Add one measurable project result to your profile.'
            ]
        });
    } catch (error) {
        res.status(500).json({ message: 'Dashboard generation failed', error: error.message });
    }
};

export const updateGameAnalytics = async (req, res) => {
    try {
        const { slug, title, difficulty, accuracy, durationSeconds, completed } = req.body;
        const profile = await getProfile(req.user.id);
        const attempt = {
            slug,
            title,
            difficulty,
            accuracy,
            durationSeconds,
            completed: Boolean(completed || accuracy === 100),
            createdAt: new Date()
        };
        const attempts = [attempt, ...(profile.analytics.attempts || [])].slice(0, 20);
        const averageAccuracy = attempts.reduce((total, item) => total + (item.accuracy || 0), 0) / attempts.length;
        const averageSpeed = attempts.reduce((total, item) => total + (item.durationSeconds || 0), 0) / attempts.length;
        const xp = (profile.analytics.xp || 0) + Math.round((accuracy || 0) * (attempt.completed ? 2 : 0.8));
        const streak = attempt.completed ? (profile.analytics.streak || 0) + 1 : profile.analytics.streak || 0;
        const solvedCount = (profile.analytics.solvedCount || 0) + (attempt.completed ? 1 : 0);
        const achievements = (profile.analytics.achievements || []).map((badge) => {
            const plainBadge = typeof badge.toObject === 'function' ? badge.toObject() : badge;
            if (plainBadge.id === 'first-run') return { ...plainBadge, unlocked: true };
            if (plainBadge.id === 'perfect-order') return { ...plainBadge, unlocked: plainBadge.unlocked || attempt.completed };
            if (plainBadge.id === 'speed-builder') return { ...plainBadge, unlocked: plainBadge.unlocked || durationSeconds <= 90 };
            if (plainBadge.id === 'streak-3') return { ...plainBadge, unlocked: plainBadge.unlocked || streak >= 3 };
            return plainBadge;
        });

        profile.analytics = {
            ...profile.analytics,
            currentScore: accuracy,
            highScore: Math.max(profile.analytics.highScore || 0, accuracy || 0),
            xp,
            streak,
            rank: scoreRank(xp),
            accuracy: clamp(averageAccuracy, 0, 100),
            averageSpeedSeconds: Math.round(averageSpeed),
            solvedCount,
            attempts,
            growth: attempts.slice(0, 6).reverse().map((item, index) => ({ label: `Run ${index + 1}`, value: item.accuracy || 0 })),
            achievements
        };

        await profile.save();
        res.json(profile.analytics);
    } catch (error) {
        res.status(500).json({ message: 'Game analytics update failed', error: error.message });
    }
};

export const getJobRecommendations = async (req, res) => {
    try {
        const profile = await getProfile(req.user.id);
        const track = getTrack(profile.preferences?.interestArea);
        const readiness = calculateReadiness(profile);
        const jobs = [
            {
                id: 'frontend-intern-remote',
                title: 'Frontend Engineering Intern',
                company: 'PixelForge Labs',
                salaryRange: '$25 - $38/hr',
                requiredSkills: ['React', 'TypeScript', 'CSS', 'Accessibility'],
                matchPercentage: clamp(readiness + (track.name.includes('Frontend') ? 10 : 0), 20, 98),
                applyLink: 'https://www.linkedin.com/jobs/search/?keywords=frontend%20intern',
                type: 'Internship',
                remote: true,
                level: 'beginner'
            },
            {
                id: 'backend-junior-node',
                title: 'Junior Backend Developer',
                company: 'APIWorks',
                salaryRange: '$70k - $95k',
                requiredSkills: ['Node.js', 'Express', 'MongoDB', 'JWT'],
                matchPercentage: clamp(readiness + (track.name.includes('Backend') ? 12 : -4), 20, 98),
                applyLink: 'https://www.linkedin.com/jobs/search/?keywords=junior%20backend%20developer',
                type: 'Full-time',
                remote: true,
                level: 'intermediate'
            },
            {
                id: 'fullstack-product',
                title: 'Full Stack Product Engineer',
                company: 'LaunchGrid',
                salaryRange: '$85k - $120k',
                requiredSkills: ['React', 'Node.js', 'Databases', 'Testing'],
                matchPercentage: readiness,
                applyLink: 'https://www.linkedin.com/jobs/search/?keywords=junior%20full%20stack%20developer',
                type: 'Full-time',
                remote: false,
                level: 'intermediate'
            }
        ];

        let liveJobs = [];
        try {
            const response = await fetch(`https://remotive.com/api/remote-jobs?search=${encodeURIComponent(track.skills[0])}`);
            if (response.ok) {
                const payload = await response.json();
                liveJobs = (payload.jobs || []).slice(0, 5).map((job) => ({
                    id: `live-${job.id}`,
                    title: job.title,
                    company: job.company_name,
                    salaryRange: job.salary || 'Not listed',
                    requiredSkills: track.skills.slice(0, 4),
                    matchPercentage: readiness,
                    applyLink: job.url,
                    type: /intern/i.test(job.title) ? 'Internship' : 'Full-time',
                    remote: true,
                    level: profile.preferences?.experienceLevel || 'beginner'
                }));
            }
        } catch {
            liveJobs = [];
        }

        res.json({ jobs: [...liveJobs, ...jobs].sort((left, right) => right.matchPercentage - left.matchPercentage) });
    } catch (error) {
        res.status(500).json({ message: 'Job recommendation failed', error: error.message });
    }
};

export const analyzeDreamCompany = async (req, res) => {
    try {
        const { company } = req.body;
        const profile = await getProfile(req.user.id);
        const track = getTrack(profile.preferences?.interestArea);
        const readiness = calculateReadiness(profile);
        const companyName = company?.trim() || 'Dream Company';
        const difficultyPenalty = /google|openai|netflix|amazon|microsoft|meta|apple/i.test(companyName) ? 10 : 3;
        const probability = clamp(readiness - difficultyPenalty + (profile.analytics?.solvedCount || 0) * 0.8, 5, 88);

        res.json({
            company: companyName,
            probability,
            matchSummary: `You currently match ${probability}% of the signal expected for a ${track.name.toLowerCase()} opportunity at ${companyName}.`,
            lacking: track.skills.slice(0, 4),
            improvementPlan: [
                'Raise DSA Blocks accuracy above 82%.',
                `Ship one ${track.projects[0].toLowerCase()} with clear README metrics.`,
                'Practice behavioral stories around ownership, debugging, and tradeoffs.'
            ],
            learningPath: track.roadmap.slice(0, 5),
            mockPrep: [
                'Run one timed coding mock per week.',
                'Prepare project deep-dives with architecture diagrams.',
                'Review role-specific system design fundamentals.'
            ]
        });
    } catch (error) {
        res.status(500).json({ message: 'Dream company analysis failed', error: error.message });
    }
};
