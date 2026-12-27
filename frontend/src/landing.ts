import type { UserSession } from './api';

export function renderLandingPage(session: UserSession | null): string {
  const isLoggedIn = !!session;

  return `
    <div class="landing-page">
      <!-- Ambient Glow Orbs -->
      <div class="ambient-glow ambient-glow--1" aria-hidden="true"></div>
      <div class="ambient-glow ambient-glow--2" aria-hidden="true"></div>
      <div class="ambient-glow ambient-glow--3" aria-hidden="true"></div>

      <!-- Navigation Bar -->
      <header class="landing-header">
        <div class="landing-nav-container">
          <a href="#hero" class="landing-brand">
            <span class="brand-mark brand-mark--small">
              <i class="fas fa-code"></i>
            </span>
            <span class="landing-brand__name">
              <strong>DevPath</strong>
              <span class="version-tag">v2.0</span>
            </span>
          </a>

          <nav class="landing-nav-links" aria-label="Main Navigation">
            <a href="#features" class="nav-link">Features</a>
            <a href="#how-it-works" class="nav-link">How It Works</a>
            <a href="#tracks" class="nav-link">Tracks</a>
            <a href="#companies" class="nav-link">Dream Co.</a>
            <a href="#comparison" class="nav-link">Why DevPath</a>
            <a href="#faq" class="nav-link">FAQ</a>
          </nav>

          <div class="landing-nav-actions">
            ${
              isLoggedIn
                ? `
                  <button class="btn btn-primary" type="button" id="landingNavDashboardBtn">
                    <i class="fas fa-gauge-high"></i>
                    <span>Dashboard</span>
                  </button>
                `
                : `
                  <button class="btn btn-ghost" type="button" id="landingNavDemoBtn" title="Test drive dashboard instantly">
                    <i class="fas fa-bolt"></i>
                    <span>Demo Mode</span>
                  </button>
                  <button class="btn btn-ghost" type="button" id="landingNavSignInBtn">
                    <span>Sign In</span>
                  </button>
                  <button class="btn btn-primary btn-glow" type="button" id="landingNavGetStartedBtn">
                    <span>Get Started</span>
                    <i class="fas fa-arrow-right"></i>
                  </button>
                `
            }
          </div>
        </div>
      </header>

      <!-- HERO SECTION -->
      <section class="landing-hero" id="hero">
        <div class="landing-hero__content">
          <div class="hero-badge">
            <span class="badge-dot"></span>
            <span>AI-Driven Developer Career Engine • DSA to Dream Offer</span>
          </div>

          <h1 class="landing-hero__title">
            Transform Your Coding Practice Into
            <span class="landing-gradient-text">Dream Job Offers.</span>
          </h1>

          <p class="landing-hero__subtitle">
            DevPath is the personalized career cockpit for software engineers. Stop grinding algorithms in isolation.
            Combine a gamified DSA arena, AI ATS resume intelligence, and tailored company roadmaps into one seamless growth journey.
          </p>

          <div class="landing-hero__cta-group">
            ${
              isLoggedIn
                ? `
                  <button class="btn btn-primary btn-lg btn-glow" type="button" id="landingHeroGetStarted">
                    <i class="fas fa-gauge-high"></i>
                    <span>Open Your Cockpit</span>
                  </button>
                `
                : `
                  <button class="btn btn-primary btn-lg btn-glow" type="button" id="landingHeroGetStarted">
                    <span>Get Started Free</span>
                    <i class="fas fa-arrow-right"></i>
                  </button>
                  <button class="btn btn-secondary btn-lg" type="button" id="landingHeroDemo">
                    <i class="fas fa-bolt"></i>
                    <span>Interactive Demo</span>
                  </button>
                  <button class="btn btn-ghost btn-lg" type="button" id="landingHeroSignIn">
                    <i class="fas fa-right-to-bracket"></i>
                    <span>Sign In</span>
                  </button>
                `
            }
          </div>

          <div class="hero-feature-tags">
            <div class="feature-tag">
              <i class="fas fa-gamepad text-cyan"></i>
              <span>Interactive DSA Sandbox</span>
            </div>
            <div class="feature-tag">
              <i class="fas fa-brain text-emerald"></i>
              <span>ATS Engine Diagnostics</span>
            </div>
            <div class="feature-tag">
              <i class="fas fa-building-columns text-amber"></i>
              <span>Tier-1 Company Readiness</span>
            </div>
            <div class="feature-tag">
              <i class="fas fa-crosshairs text-sky"></i>
              <span>Skill-Matched Job Radar</span>
            </div>
          </div>
        </div>

        <!-- HERO INTERACTIVE COCKPIT SHOWCASE -->
        <div class="hero-showcase">
          <div class="showcase-window">
            <div class="showcase-window__topbar">
              <div class="window-controls">
                <span class="dot dot--red"></span>
                <span class="dot dot--amber"></span>
                <span class="dot dot--green"></span>
              </div>
              <div class="window-title">
                <i class="fas fa-terminal"></i>
                <span>devpath-telemetry://cockpit.v2.live</span>
              </div>
              <div class="window-status">
                <span class="live-pulse"></span>
                <span>Active Pilot</span>
              </div>
            </div>

            <div class="showcase-window__body">
              <!-- Telemetry Widget 1: DSA Game -->
              <div class="cockpit-card">
                <div class="cockpit-card__head">
                  <div class="icon-bubble icon-bubble--cyan">
                    <i class="fas fa-gamepad"></i>
                  </div>
                  <div>
                    <span class="card-kicker">DSA Engine</span>
                    <strong>Level 4 • Array Maestro</strong>
                  </div>
                  <span class="stat-badge">+240 XP</span>
                </div>
                <div class="cockpit-progress-row">
                  <div class="progress-bar-bg">
                    <div class="progress-bar-fill" style="width: 78%;"></div>
                  </div>
                  <span class="progress-label">78% to Level 5</span>
                </div>
                <div class="cockpit-metrics">
                  <div><small>Streak</small><strong>12 Days 🔥</strong></div>
                  <div><small>Accuracy</small><strong>91.4%</strong></div>
                  <div><small>Solves</small><strong>64 Problems</strong></div>
                </div>
              </div>

              <!-- Telemetry Widget 2: AI Resume Scanner -->
              <div class="cockpit-card">
                <div class="cockpit-card__head">
                  <div class="icon-bubble icon-bubble--emerald">
                    <i class="fas fa-brain"></i>
                  </div>
                  <div>
                    <span class="card-kicker">ATS Engine</span>
                    <strong>Resume Diagnostic</strong>
                  </div>
                  <span class="stat-badge stat-badge--success">86/100 ATS</span>
                </div>
                <div class="ai-pill-quote">
                  <i class="fas fa-sparkles text-emerald"></i>
                  <span>"Identified 14 verified skills. Gap detected: Add production Redis caching & Docker orchestration to unlock +12% match rate."</span>
                </div>
                <div class="skill-chips-row">
                  <span class="chip chip--verified"><i class="fas fa-check"></i> React 19</span>
                  <span class="chip chip--verified"><i class="fas fa-check"></i> Node.js</span>
                  <span class="chip chip--verified"><i class="fas fa-check"></i> TypeScript</span>
                  <span class="chip chip--gap"><i class="fas fa-triangle-exclamation"></i> Redis</span>
                </div>
              </div>

              <!-- Telemetry Widget 3: Dream Company Readiness -->
              <div class="cockpit-card">
                <div class="cockpit-card__head">
                  <div class="icon-bubble icon-bubble--amber">
                    <i class="fas fa-building-columns"></i>
                  </div>
                  <div>
                    <span class="card-kicker">Target Readiness</span>
                    <strong>Dream Companies</strong>
                  </div>
                  <span class="stat-badge stat-badge--accent">Tier-1 Track</span>
                </div>
                <div class="company-mini-bars">
                  <div class="company-bar-item">
                    <div class="company-bar-info">
                      <span>Google</span>
                      <strong>84%</strong>
                    </div>
                    <div class="progress-bar-bg"><div class="progress-bar-fill fill-cyan" style="width: 84%;"></div></div>
                  </div>
                  <div class="company-bar-item">
                    <div class="company-bar-info">
                      <span>Meta</span>
                      <strong>89%</strong>
                    </div>
                    <div class="progress-bar-bg"><div class="progress-bar-fill fill-emerald" style="width: 89%;"></div></div>
                  </div>
                  <div class="company-bar-item">
                    <div class="company-bar-info">
                      <span>Amazon</span>
                      <strong>93%</strong>
                    </div>
                    <div class="progress-bar-bg"><div class="progress-bar-fill fill-amber" style="width: 93%;"></div></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- VALUE PROP METRICS STRIP -->
      <section class="landing-stats-strip">
        <div class="stat-item">
          <strong class="stat-number">100+</strong>
          <span class="stat-label">Algorithmic Scenarios</span>
          <small class="stat-desc">Array, tree, graph & DP puzzles</small>
        </div>
        <div class="stat-item">
          <strong class="stat-number">94%</strong>
          <span class="stat-label">ATS Match Accuracy</span>
          <small class="stat-desc">Gemini vector semantic extraction</small>
        </div>
        <div class="stat-item">
          <strong class="stat-number">6 Tracks</strong>
          <span class="stat-label">Engineering Domains</span>
          <small class="stat-desc">Full-Stack, AI, DevOps, Systems</small>
        </div>
        <div class="stat-item">
          <strong class="stat-number">3.2x</strong>
          <span class="stat-label">Faster Interview Prep</span>
          <small class="stat-desc">Laser-targeted gap remediation</small>
        </div>
      </section>

      <!-- WHAT IS DEVPATH / CORE USES SECTION -->
      <section class="landing-section" id="features">
        <div class="section-heading text-center">
          <p class="eyebrow">Comprehensive Developer Cockpit</p>
          <h2 class="section-title">Everything You Need to Crack Modern Tech Offers</h2>
          <p class="section-subtitle">
            Most platforms give you isolated problem sets or static video courses. DevPath connects every piece of the puzzle:
            gamified coding logic, AI resume audits, custom roadmaps, and dream-company hiring heuristics.
          </p>
        </div>

        <div class="features-grid">
          <!-- Feature 1 -->
          <article class="feature-card">
            <div class="feature-card__icon icon-gradient--cyan">
              <i class="fas fa-gamepad"></i>
            </div>
            <span class="feature-tag">Gamified Learning</span>
            <h3 class="feature-title">Interactive DSA Blocks Arena</h3>
            <p class="feature-body">
              Master complex data structures through an intuitive, visual blocks arena. Solve two-pointer arrays, sliding windows, binary trees, and dynamic programming challenges with real-time feedback, combo streaks, and level progression.
            </p>
            <ul class="feature-bullets">
              <li><i class="fas fa-check text-cyan"></i> Visual algorithm execution & dry-runs</li>
              <li><i class="fas fa-check text-cyan"></i> Earn XP, unlock mastery badges & streaks</li>
              <li><i class="fas fa-check text-cyan"></i> Aligned with top LeetCode problem patterns</li>
            </ul>
          </article>

          <!-- Feature 2 -->
          <article class="feature-card">
            <div class="feature-card__icon icon-gradient--emerald">
              <i class="fas fa-brain"></i>
            </div>
            <span class="feature-tag">AI Microservice</span>
            <h3 class="feature-title">ATS Resume & Skill Diagnostic</h3>
            <p class="feature-body">
              Upload your PDF/DOCX resume and let our ATS Engine scan it. It parses semantic skills, evaluates ATS compatibility, and highlights the exact missing technologies top recruiters look for.
            </p>
            <ul class="feature-bullets">
              <li><i class="fas fa-check text-emerald"></i> Vector embedding similarity matching</li>
              <li><i class="fas fa-check text-emerald"></i> Actionable bullet-point improvements</li>
              <li><i class="fas fa-check text-emerald"></i> Detailed ATS formatting & keyword checklist</li>
            </ul>
          </article>

          <!-- Feature 3 -->
          <article class="feature-card">
            <div class="feature-card__icon icon-gradient--purple">
              <i class="fas fa-route"></i>
            </div>
            <span class="feature-tag">Tailored Roadmaps</span>
            <h3 class="feature-title">Personalized Multi-Week Curriculum</h3>
            <p class="feature-body">
              Forget generic 100-day lists. DevPath constructs a dynamic, week-by-week learning syllabus calibrated to your current experience level (Beginner, Intermediate, Advanced) and your realistic weekly time commitment.
            </p>
            <ul class="feature-bullets">
              <li><i class="fas fa-check text-purple"></i> Milestone-based weekly tracking</li>
              <li><i class="fas fa-check text-purple"></i> Practical hands-on project recommendations</li>
              <li><i class="fas fa-check text-purple"></i> Continuously adapts as you complete topics</li>
            </ul>
          </article>

          <!-- Feature 4 -->
          <article class="feature-card">
            <div class="feature-card__icon icon-gradient--amber">
              <i class="fas fa-building-columns"></i>
            </div>
            <span class="feature-tag">Hiring Benchmarks</span>
            <h3 class="feature-title">Dream Company Readiness Analyzer</h3>
            <p class="feature-body">
              Benchmark your skills directly against verified hiring bars at Google, Meta, Amazon, Microsoft, Netflix, Apple, Uber, and Stripe. Receive custom mock prep questions tailored specifically to each tech giant's evaluation criteria.
            </p>
            <ul class="feature-bullets">
              <li><i class="fas fa-check text-amber"></i> Proprietary company readiness scoring</li>
              <li><i class="fas fa-check text-amber"></i> Specific focus areas: DSA, System Design, Concurrency</li>
              <li><i class="fas fa-check text-amber"></i> Behavioral & leadership prompt guidance</li>
            </ul>
          </article>

          <!-- Feature 5 -->
          <article class="feature-card">
            <div class="feature-card__icon icon-gradient--sky">
              <i class="fas fa-briefcase"></i>
            </div>
            <span class="feature-tag">Smart Opportunities</span>
            <h3 class="feature-title">Intelligent Job Radar & Gap Alerts</h3>
            <p class="feature-body">
              Discover engineering job listings matched to your verified tech stack. Each listing details your exact readiness match percentage and explicitly flags the 1 or 2 missing skills you need to learn to maximize interview callbacks.
            </p>
            <ul class="feature-bullets">
              <li><i class="fas fa-check text-sky"></i> Filter by Remote, Full-Time, or Internship</li>
              <li><i class="fas fa-check text-sky"></i> Visual breakdown of matched vs. missing skills</li>
              <li><i class="fas fa-check text-sky"></i> Instant learning path links for missing gaps</li>
            </ul>
          </article>

          <!-- Feature 6 -->
          <article class="feature-card">
            <div class="feature-card__icon icon-gradient--rose">
              <i class="fas fa-layer-group"></i>
            </div>
            <span class="feature-tag">Full-Stack Architecture</span>
            <h3 class="feature-title">Modern Full-Stack & Multi-Platform</h3>
            <p class="feature-body">
              Engineered with production-grade technologies: Node.js & Express REST API, MongoDB persistent document store, Python FastAPI microservice with Gemini LLM, reactive TypeScript/Vite frontend, and an Android client.
            </p>
            <ul class="feature-bullets">
              <li><i class="fas fa-check text-rose"></i> JWT security, bcrypt & Google Sign-In</li>
              <li><i class="fas fa-check text-rose"></i> Resilient local fallback when offline</li>
              <li><i class="fas fa-check text-rose"></i> Companion Android app for on-the-go practice</li>
            </ul>
          </article>
        </div>
      </section>

      <!-- HOW IT WORKS STEP-BY-STEP -->
      <section class="landing-section landing-section--subtle" id="how-it-works">
        <div class="section-heading text-center">
          <p class="eyebrow">A Clear 4-Step Trajectory</p>
          <h2 class="section-title">How DevPath Propels Your Career</h2>
          <p class="section-subtitle">
            From your first diagnostic solve to your final on-site interview offer, DevPath provides a structured, stress-free path forward.
          </p>
        </div>

        <div class="workflow-steps">
          <div class="workflow-step">
            <div class="workflow-step__num">01</div>
            <div class="workflow-step__icon"><i class="fas fa-sliders"></i></div>
            <h4>Define Your Focus</h4>
            <p>Pick your engineering domain (Full-Stack, AI/ML, Systems, Frontend, Mobile) and configure your weekly availability.</p>
          </div>

          <div class="workflow-step-connector">
            <i class="fas fa-chevron-right"></i>
          </div>

          <div class="workflow-step">
            <div class="workflow-step__num">02</div>
            <div class="workflow-step__icon"><i class="fas fa-file-invoice"></i></div>
            <h4>AI Resume Scan</h4>
            <p>Upload your resume to extract skills, compute your ATS score, and receive targeted feedback on missing technical keywords.</p>
          </div>

          <div class="workflow-step-connector">
            <i class="fas fa-chevron-right"></i>
          </div>

          <div class="workflow-step">
            <div class="workflow-step__num">03</div>
            <div class="workflow-step__icon"><i class="fas fa-code-merge"></i></div>
            <h4>Level Up with DSA</h4>
            <p>Solve algorithm challenges in our gamified sandbox, building muscle memory, speed, and real algorithmic intuition.</p>
          </div>

          <div class="workflow-step-connector">
            <i class="fas fa-chevron-right"></i>
          </div>

          <div class="workflow-step">
            <div class="workflow-step__num">04</div>
            <div class="workflow-step__icon"><i class="fas fa-trophy"></i></div>
            <h4>Target Dream Companies</h4>
            <p>Track your readiness percentages for top tech companies and apply for matched roles where you have a proven competitive edge.</p>
          </div>
        </div>
      </section>

      <!-- SUPPORTED TRACKS -->
      <section class="landing-section" id="tracks">
        <div class="section-heading text-center">
          <p class="eyebrow">Tailored For Today's Tech Industry</p>
          <h2 class="section-title">Engineered For 6 High-Demand Tracks</h2>
          <p class="section-subtitle">
            Choose your specialization and get curriculum, coding challenges, and job matches custom-fit for that exact career ladder.
          </p>
        </div>

        <div class="tracks-grid">
          <div class="track-card">
            <div class="track-card__head">
              <i class="fas fa-server track-icon"></i>
              <div>
                <h4>Full-Stack Web</h4>
                <small>Senior Engineering Track</small>
              </div>
            </div>
            <p>Modern full-stack architecture, microservices, REST/GraphQL, database indexing, and state management.</p>
            <div class="tech-pills">
              <span>React</span><span>Node.js</span><span>TypeScript</span><span>MongoDB</span><span>PostgreSQL</span><span>Docker</span>
            </div>
          </div>

          <div class="track-card">
            <div class="track-card__head">
              <i class="fas fa-microchip track-icon"></i>
              <div>
                <h4>AI & Machine Learning</h4>
                <small>LLM & Data Intelligence</small>
              </div>
            </div>
            <p>Vector databases, LLM prompt engineering, embeddings, PyTorch, model fine-tuning, and scalable inference.</p>
            <div class="tech-pills">
              <span>Python</span><span>FastAPI</span><span>Gemini</span><span>LangChain</span><span>PyTorch</span><span>ChromaDB</span>
            </div>
          </div>

          <div class="track-card">
            <div class="track-card__head">
              <i class="fas fa-network-wired track-icon"></i>
              <div>
                <h4>Cloud & Systems</h4>
                <small>Scalability & Distributed</small>
              </div>
            </div>
            <p>Distributed concurrency, low-latency architectures, caching strategies, container orchestration, and RPCs.</p>
            <div class="tech-pills">
              <span>Go</span><span>Docker</span><span>Kubernetes</span><span>Redis</span><span>Kafka</span><span>AWS</span>
            </div>
          </div>

          <div class="track-card">
            <div class="track-card__head">
              <i class="fas fa-desktop track-icon"></i>
              <div>
                <h4>Frontend Architecture</h4>
                <small>Design Systems & Perf</small>
              </div>
            </div>
            <p>Component lifecycle, Core Web Vitals, WebGL, animations, accessibility, and high-performance DOM renderers.</p>
            <div class="tech-pills">
              <span>TypeScript</span><span>Next.js</span><span>CSS Modules</span><span>Tailwind</span><span>Vite</span><span>Playwright</span>
            </div>
          </div>

          <div class="track-card">
            <div class="track-card__head">
              <i class="fas fa-mobile-screen-button track-icon"></i>
              <div>
                <h4>Mobile Engineering</h4>
                <small>Native Android & iOS</small>
              </div>
            </div>
            <p>Modern mobile architecture, asynchronous reactive streams, offline caching, and responsive UI frameworks.</p>
            <div class="tech-pills">
              <span>Kotlin</span><span>Jetpack Compose</span><span>Coroutines</span><span>Room</span><span>Retrofit</span><span>Android SDK</span>
            </div>
          </div>

          <div class="track-card">
            <div class="track-card__head">
              <i class="fas fa-shield-halved track-icon"></i>
              <div>
                <h4>DevOps & Reliability</h4>
                <small>SRE & Automation</small>
              </div>
            </div>
            <p>Automated CI/CD pipelines, Infrastructure as Code, observability, chaos testing, and Zero-Trust cloud security.</p>
            <div class="tech-pills">
              <span>Terraform</span><span>GitHub Actions</span><span>Linux</span><span>Prometheus</span><span>Grafana</span><span>Nginx</span>
            </div>
          </div>
        </div>
      </section>

      <!-- DREAM COMPANIES SHOWCASE -->
      <section class="landing-section landing-section--subtle" id="companies">
        <div class="section-heading text-center">
          <p class="eyebrow">Crack High-Tier Technical Interviews</p>
          <h2 class="section-title">Prepare Directly for Dream Company Hiring Bars</h2>
          <p class="section-subtitle">
            Every top tech company has distinct interview rubrics. DevPath benchmarks your progress against their specific standards.
          </p>
        </div>

        <div class="company-showcase-grid">
          <div class="company-card">
            <div class="company-card__brand">
              <i class="fab fa-google company-logo company-logo--google"></i>
              <div>
                <h4>Google</h4>
                <span class="company-tag">Algorithmic Depth & Scalability</span>
              </div>
            </div>
            <p class="company-card__desc">Focuses heavily on dynamic programming, graph traversals, and rigorous Big-O time and space optimization.</p>
            <div class="company-criteria">
              <div class="criteria-item"><i class="fas fa-check text-emerald"></i> Deep Graph & Tree Puzzles</div>
              <div class="criteria-item"><i class="fas fa-check text-emerald"></i> Memory & Complexity Limits</div>
              <div class="criteria-item"><i class="fas fa-check text-emerald"></i> Distributed Systems Principles</div>
            </div>
          </div>

          <div class="company-card">
            <div class="company-card__brand">
              <i class="fab fa-meta company-logo company-logo--meta"></i>
              <div>
                <h4>Meta</h4>
                <span class="company-tag">Speed & Product Architecture</span>
              </div>
            </div>
            <p class="company-card__desc">Values lightning-fast bug-free algorithmic coding, practical product design, and clean modular abstractions.</p>
            <div class="company-criteria">
              <div class="criteria-item"><i class="fas fa-check text-cyan"></i> Fast Two-Problem Coding Rounds</div>
              <div class="criteria-item"><i class="fas fa-check text-cyan"></i> Real-World Product Architecture</div>
              <div class="criteria-item"><i class="fas fa-check text-cyan"></i> High-Throughput Data Flow</div>
            </div>
          </div>

          <div class="company-card">
            <div class="company-card__brand">
              <i class="fab fa-amazon company-logo company-logo--amazon"></i>
              <div>
                <h4>Amazon</h4>
                <span class="company-tag">Leadership Principles & Microservices</span>
              </div>
            </div>
            <p class="company-card__desc">Tests scalable service design, DynamoDB indexing, OOP principles, and deep alignment with behavioral tenets.</p>
            <div class="company-criteria">
              <div class="criteria-item"><i class="fas fa-check text-amber"></i> 16 Leadership Principles Prep</div>
              <div class="criteria-item"><i class="fas fa-check text-amber"></i> Event-Driven Architecture</div>
              <div class="criteria-item"><i class="fas fa-check text-amber"></i> Resilient Error Handling</div>
            </div>
          </div>

          <div class="company-card">
            <div class="company-card__brand">
              <i class="fab fa-microsoft company-logo company-logo--microsoft"></i>
              <div>
                <h4>Microsoft</h4>
                <span class="company-tag">Enterprise Architecture & Clean Code</span>
              </div>
            </div>
            <p class="company-card__desc">Emphasizes robust maintainability, cloud integrations, thorough edge-case testing, and collaborative design.</p>
            <div class="company-criteria">
              <div class="criteria-item"><i class="fas fa-check text-sky"></i> OOP & SOLID Design Patterns</div>
              <div class="criteria-item"><i class="fas fa-check text-sky"></i> Azure / Cloud Scalability</div>
              <div class="criteria-item"><i class="fas fa-check text-sky"></i> Comprehensive Unit Testing</div>
            </div>
          </div>
        </div>
      </section>

      <!-- COMPARISON SECTION -->
      <section class="landing-section" id="comparison">
        <div class="section-heading text-center">
          <p class="eyebrow">The DevPath Advantage</p>
          <h2 class="section-title">Why DevPath Outperforms Conventional Prep</h2>
          <p class="section-subtitle">
            See how DevPath transforms a disconnected, frustrating preparation process into a unified, high-confidence career sprint.
          </p>
        </div>

        <div class="comparison-table-wrapper">
          <table class="comparison-table">
            <thead>
              <tr>
                <th>Preparation Dimension</th>
                <th>Standard LeetCode</th>
                <th>Traditional Bootcamps</th>
                <th class="highlight-col">DevPath Platform</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Algorithmic Practice</strong></td>
                <td>Static code editor with test cases</td>
                <td>Passive video lectures & assignments</td>
                <td class="highlight-col"><i class="fas fa-check-circle text-emerald"></i> Gamified visual blocks with XP & streaks</td>
              </tr>
              <tr>
                <td><strong>Resume & ATS Analysis</strong></td>
                <td>None (completely unaddressed)</td>
                <td>Generic one-size-fits-all PDF template</td>
                <td class="highlight-col"><i class="fas fa-check-circle text-emerald"></i> ATS Engine vector parsing & keyword scoring</td>
              </tr>
              <tr>
                <td><strong>Company-Specific Prep</strong></td>
                <td>Guessing through user forum threads</td>
                <td>Vague mock interviews</td>
                <td class="highlight-col"><i class="fas fa-check-circle text-emerald"></i> Dedicated readiness analyzer for FAANG & Tier-1</td>
              </tr>
              <tr>
                <td><strong>Job Opportunity Radar</strong></td>
                <td>Raw links with no skill alignment</td>
                <td>Infrequent hiring partner days</td>
                <td class="highlight-col"><i class="fas fa-check-circle text-emerald"></i> Live skill-gap matching with missing topic flags</td>
              </tr>
              <tr>
                <td><strong>Personalized Roadmaps</strong></td>
                <td>Self-guided confusion & burnout</td>
                <td>Fixed, inflexible cohort schedule</td>
                <td class="highlight-col"><i class="fas fa-check-circle text-emerald"></i> Dynamic milestones tuned to your weekly hours</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- FREQUENTLY ASKED QUESTIONS -->
      <section class="landing-section landing-section--subtle" id="faq">
        <div class="section-heading text-center">
          <p class="eyebrow">Got Questions?</p>
          <h2 class="section-title">Frequently Asked Questions</h2>
          <p class="section-subtitle">Everything you need to know about DevPath and how to get started.</p>
        </div>

        <div class="faq-grid">
          <div class="faq-card">
            <h4><i class="fas fa-circle-question text-cyan"></i> What is DevPath?</h4>
            <p>DevPath is an integrated developer growth cockpit that combines gamified DSA problem solving with AI-driven resume diagnostics, personalized roadmaps, and dream company hiring analytics to prepare you for senior engineering offers.</p>
          </div>

          <div class="faq-card">
            <h4><i class="fas fa-circle-question text-emerald"></i> How does the AI Resume Analyzer work?</h4>
            <p>Our dedicated microservice embeds your resume into vector representations and utilizes our ATS Engine to detect formatting issues, extract verified skills, and highlight high-impact missing competencies.</p>
          </div>

          <div class="faq-card">
            <h4><i class="fas fa-circle-question text-purple"></i> Can I test the platform without registering?</h4>
            <p>Absolutely! Simply click the "Demo Mode" button on any page to immediately launch a fully functional cockpit populated with sample analytics, game stats, and job recommendations.</p>
          </div>

          <div class="faq-card">
            <h4><i class="fas fa-circle-question text-amber"></i> How is the DSA Game different from traditional LeetCode?</h4>
            <p>Instead of staring at an empty code box, the DSA Game visualizes algorithms with interactive blocks, tracks XP, unlocks achievements, and rewards combo streaks, making algorithmic intuition second nature.</p>
          </div>

          <div class="faq-card">
            <h4><i class="fas fa-circle-question text-sky"></i> Is there a mobile app available?</h4>
            <p>Yes, DevPath features an Android companion application in the <code>/android</code> module, allowing you to practice questions, review insights, and monitor roadmaps on the move.</p>
          </div>

          <div class="faq-card">
            <h4><i class="fas fa-circle-question text-rose"></i> Is DevPath free to use?</h4>
            <p>Yes! DevPath is open-source and free to get started. You can register an account, test drive with Google OAuth, or run with local fallback anytime.</p>
          </div>
        </div>
      </section>

      <!-- GRAND FINALE GET STARTED CTA -->
      <section class="landing-cta-banner">
        <div class="cta-banner-content">
          <div class="cta-badge">
            <i class="fas fa-rocket text-cyan"></i>
            <span>Ready to accelerate your trajectory?</span>
          </div>

          <h2 class="cta-banner-title">
            Take Control of Your Developer Future Today.
          </h2>

          <p class="cta-banner-subtitle">
            Join thousands of developers mastering algorithms, eliminating resume blindspots with AI,
            and walking into top tech interviews with absolute confidence.
          </p>

          <div class="cta-banner-buttons">
            ${
              isLoggedIn
                ? `
                  <button class="btn btn-primary btn-cta-main" type="button" id="landingBottomGetStarted">
                    <i class="fas fa-gauge-high"></i>
                    <span>Go To Your Dashboard</span>
                  </button>
                `
                : `
                  <button class="btn btn-primary btn-cta-main btn-glow" type="button" id="landingBottomGetStarted">
                    <span>Get Started Free</span>
                    <i class="fas fa-arrow-right"></i>
                  </button>
                  <button class="btn btn-secondary btn-cta-main" type="button" id="landingBottomDemo">
                    <i class="fas fa-bolt"></i>
                    <span>Instant Demo Mode</span>
                  </button>
                  <button class="btn btn-ghost btn-cta-main" type="button" id="landingBottomSignIn">
                    <i class="fas fa-right-to-bracket"></i>
                    <span>Sign In</span>
                  </button>
                `
            }
          </div>

          <div class="cta-guarantees">
            <span><i class="fas fa-check text-emerald"></i> 100% Free to Begin</span>
            <span><i class="fas fa-check text-emerald"></i> No Credit Card Required</span>
            <span><i class="fas fa-check text-emerald"></i> Instant AI Diagnostics</span>
            <span><i class="fas fa-check text-emerald"></i> Gamified DSA Arena</span>
          </div>
        </div>
      </section>

      <!-- LANDING FOOTER -->
      <footer class="landing-footer">
        <div class="footer-grid">
          <div class="footer-brand-col">
            <div class="footer-brand">
              <span class="brand-mark brand-mark--small"><i class="fas fa-code"></i></span>
              <strong>DevPath</strong>
            </div>
            <p class="footer-desc">
              The AI-powered developer learning, career growth, and interview preparation platform.
              Bridging the gap between algorithms and career-defining offers.
            </p>
            <div class="footer-social-row">
              <span class="social-chip"><i class="fab fa-github"></i> GitHub</span>
              <span class="social-chip"><i class="fab fa-discord"></i> Community</span>
              <span class="social-chip"><i class="fab fa-android"></i> Android APK</span>
            </div>
          </div>

          <div class="footer-col">
            <h5>Core Features</h5>
            <ul>
              <li><a href="#features">DSA Game Arena</a></li>
              <li><a href="#features">ATS Resume Diagnostic</a></li>
              <li><a href="#features">Personalized Roadmaps</a></li>
              <li><a href="#companies">Dream Company Analyzer</a></li>
              <li><a href="#features">Skill-Matched Job Radar</a></li>
            </ul>
          </div>

          <div class="footer-col">
            <h5>Engineering Tracks</h5>
            <ul>
              <li><a href="#tracks">Full-Stack Web</a></li>
              <li><a href="#tracks">AI & Machine Learning</a></li>
              <li><a href="#tracks">Cloud & Systems</a></li>
              <li><a href="#tracks">Frontend Architecture</a></li>
              <li><a href="#tracks">Mobile Development</a></li>
              <li><a href="#tracks">DevOps & SRE</a></li>
            </ul>
          </div>

          <div class="footer-col">
            <h5>Architecture</h5>
            <ul>
              <li><span>Node.js / Express API</span></li>
              <li><span>MongoDB Database</span></li>
              <li><span>Python FastAPI & ATS Engine</span></li>
              <li><span>Vite + TypeScript Web</span></li>
              <li><span>Android Native Client</span></li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom-bar">
          <p>© 2026 DevPath Major. Engineered with precision for software developers.</p>
          <div class="footer-bottom-links">
            <a href="#hero">Back to Top <i class="fas fa-arrow-up"></i></a>
          </div>
        </div>
      </footer>
    </div>
  `;
}
