import assert from 'assert';

const API_BASE = 'http://localhost:3001/api/v1';

async function testAptitudeSystem() {
    console.log('--- Starting Aptitude System Integration Tests ---');

    // 1. Fetch categories
    console.log('1. Testing GET /aptitude/categories...');
    const catRes = await fetch(`${API_BASE}/aptitude/categories`);
    assert.strictEqual(catRes.status, 200, 'Categories endpoint should return 200');
    const catData = await catRes.json();
    assert.ok(Array.isArray(catData.categories), 'Should return categories array');
    assert.strictEqual(catData.categories.length, 3, 'Should return 3 categories');

    const quant = catData.categories.find((c) => c.id === 'quantitative');
    const logical = catData.categories.find((c) => c.id === 'logical');
    const verbal = catData.categories.find((c) => c.id === 'verbal');

    assert.ok(quant, 'Quantitative category must exist');
    assert.ok(logical, 'Logical category must exist');
    assert.ok(verbal, 'Verbal category must exist');

    assert.strictEqual(quant.totalQuestions, 100, 'Quant should have 100 questions');
    assert.strictEqual(logical.totalQuestions, 100, 'Logical should have 100 questions');
    assert.strictEqual(verbal.totalQuestions, 100, 'Verbal should have 100 questions');

    assert.strictEqual(quant.topicCount, 17, 'Quant should have 17 topics');
    assert.strictEqual(logical.topicCount, 11, 'Logical should have 11 topics');
    assert.strictEqual(verbal.topicCount, 9, 'Verbal should have 9 topics');
    console.log('   ✓ Categories metadata validated (100 questions each, 17/11/9 topics).');

    // 2. Fetch topics for a category
    console.log('2. Testing GET /aptitude/topics?category=quantitative...');
    const topRes = await fetch(`${API_BASE}/aptitude/topics?category=quantitative`);
    assert.strictEqual(topRes.status, 200);
    const topData = await topRes.json();
    assert.strictEqual(topData.category, 'quantitative');
    assert.ok(topData.topics.length >= 17);
    console.log(`   ✓ Retrieved ${topData.topics.length} topics for Quantitative Aptitude.`);

    // 3. Register a test user
    const email = `aptitude_tester_${Date.now()}@devpath.io`;
    const regRes = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: 'Aptitude Pro',
            email,
            password: 'Password123!',
            preferences: { interestArea: 'frontend' }
        })
    });
    const regData = await regRes.json();
    const token = regData.token;
    assert.ok(token, 'User should receive auth token');
    console.log('3. Registered test user for session tests.');

    // 4. Start a practice session
    console.log('4. Testing POST /aptitude/session/start (Mixed Practice)...');
    const startRes = await fetch(`${API_BASE}/aptitude/session/start`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
            category: 'quantitative',
            mode: 'mixed',
            difficulty: 'mixed'
        })
    });
    assert.strictEqual(startRes.status, 201, 'Session should be created (201)');
    const sessionData = await startRes.json();
    assert.ok(sessionData.sessionId, 'Should return a sessionId');
    assert.strictEqual(sessionData.totalQuestions, 10, 'Must have exactly 10 questions');
    assert.strictEqual(sessionData.questions.length, 10, 'Questions array must have length 10');

    // SECURITY CHECK: Verify answer keys and explanations are NOT leaked to client!
    for (const q of sessionData.questions) {
        assert.strictEqual(q.correctAnswer, undefined, 'SECURITY: correctAnswer must NOT be sent to client!');
        assert.strictEqual(q.correctOption, undefined, 'SECURITY: correctOption must NOT be sent to client!');
        assert.strictEqual(q.explanation, undefined, 'SECURITY: explanation must NOT be sent to client!');
        assert.ok(Array.isArray(q.options) && q.options.length === 4, 'Question must have 4 options');
    }
    console.log('   ✓ Session started with exactly 10 questions. Verified 0 answer-key leakage!');

    // 5. Answer questions
    console.log('5. Testing POST /aptitude/session/:id/answer (Save answer)...');
    const firstQ = sessionData.questions[0];
    const ansRes = await fetch(`${API_BASE}/aptitude/session/${sessionData.sessionId}/answer`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
            questionId: firstQ.questionId,
            selectedOption: 'B'
        })
    });
    assert.strictEqual(ansRes.status, 200);
    const ansData = await ansRes.json();
    assert.strictEqual(ansData.success, true);
    assert.strictEqual(ansData.selectedOption, 'B');
    console.log('   ✓ Answer saved successfully.');

    // 6. Submit session
    console.log('6. Testing POST /aptitude/session/:id/submit...');
    // Provide answers for remaining questions
    const submissionAnswers = sessionData.questions.map((q, idx) => ({
        questionId: q.questionId,
        selectedOption: idx % 2 === 0 ? 'B' : 'A'
    }));

    const submitRes = await fetch(`${API_BASE}/aptitude/session/${sessionData.sessionId}/submit`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
            answers: submissionAnswers,
            timeSpentSeconds: 145
        })
    });
    assert.strictEqual(submitRes.status, 200);
    const resultData = await submitRes.json();
    assert.strictEqual(resultData.maxScore, 50, 'Max score should be 50');
    assert.strictEqual(resultData.score, resultData.correctAnswers * 5, 'Score must be 5 pts per correct');
    assert.strictEqual(resultData.xpEarned, resultData.correctAnswers * 5, 'XP earned must be 5 XP per correct');
    console.log(`   ✓ Session evaluated: ${resultData.correctAnswers}/10 correct, Score: ${resultData.score}/50, XP: +${resultData.xpEarned} XP.`);

    // 7. Anti-Farming check: re-submitting must NOT award XP again!
    console.log('7. Testing Anti-Farming safeguard on re-submit...');
    const dupSubmitRes = await fetch(`${API_BASE}/aptitude/session/${sessionData.sessionId}/submit`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
            answers: submissionAnswers,
            timeSpentSeconds: 150
        })
    });
    const dupResult = await dupSubmitRes.json();
    assert.strictEqual(dupResult.xpResult.awarded, false, 'Duplicate submit must NOT award XP!');
    console.log('   ✓ Anti-farming validated: duplicate submission blocked duplicate XP.');

    // 8. Review session
    console.log('8. Testing GET /aptitude/session/:id/review...');
    const revRes = await fetch(`${API_BASE}/aptitude/session/${sessionData.sessionId}/review`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` }
    });
    assert.strictEqual(revRes.status, 200);
    const revData = await revRes.json();
    assert.strictEqual(revData.questions.length, 10);
    // After submission, correctOption, correctAnswer, and explanation are available
    for (const q of revData.questions) {
        assert.ok(q.correctOption, 'Review must include correctOption');
        assert.ok(q.correctAnswer, 'Review must include correctAnswer');
        assert.ok(q.explanation !== undefined, 'Review must include explanation');
    }
    console.log('   ✓ Review verified: all 10 questions include correct answers and explanations.');

    // 9. User stats
    console.log('9. Testing GET /aptitude/stats...');
    const statsRes = await fetch(`${API_BASE}/aptitude/stats`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` }
    });
    assert.strictEqual(statsRes.status, 200);
    const statsData = await statsRes.json();
    assert.strictEqual(statsData.totalSessions, 1);
    assert.strictEqual(statsData.totalQuestionsAttempted, 10);
    assert.strictEqual(statsData.totalAptitudeXP, resultData.xpEarned);
    console.log('   ✓ User aptitude statistics aggregated accurately.');

    console.log('\n--- All Aptitude Integration Tests Passed 100%! ---');
}

testAptitudeSystem().catch((err) => {
    console.error('Test failed:', err);
    process.exit(1);
});
