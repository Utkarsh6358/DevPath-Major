// Mock code evaluation endpoint
// In production, this would sandbox-execute user code against test cases.

const sampleProblems = [
    {
        id: 'p-1',
        title: 'Reverse a String',
        description: 'Write a function that takes a string and returns it reversed.',
        examples: [
            { input: '"hello"', expectedOutput: '"olleh"' },
            { input: '"world"', expectedOutput: '"dlrow"' }
        ],
        difficulty: 'Easy'
    },
    {
        id: 'p-2',
        title: 'Find Maximum in Array',
        description: 'Write a function that returns the maximum value in an array of integers.',
        examples: [
            { input: '[3, 7, 2, 9, 1]', expectedOutput: '9' },
            { input: '[-1, -5, -2]', expectedOutput: '-1' }
        ],
        difficulty: 'Easy'
    },
    {
        id: 'p-3',
        title: 'Palindrome Check',
        description: 'Write a function that checks whether a given string is a palindrome.',
        examples: [
            { input: '"racecar"', expectedOutput: 'true' },
            { input: '"hello"', expectedOutput: 'false' }
        ],
        difficulty: 'Medium'
    },
    {
        id: 'p-4',
        title: 'FizzBuzz',
        description: 'Print numbers 1 to N. For multiples of 3 print "Fizz", for 5 print "Buzz", for both print "FizzBuzz".',
        examples: [
            { input: '15', expectedOutput: '1,2,Fizz,4,Buzz,Fizz,7,8,Fizz,Buzz,11,Fizz,13,14,FizzBuzz' }
        ],
        difficulty: 'Easy'
    }
];

// GET /api/v1/problems
export const getProblems = (req, res) => {
    res.json(sampleProblems);
};

// GET /api/v1/problems/:id
export const getProblemById = (req, res) => {
    const problem = sampleProblems.find(p => p.id === req.params.id);
    if (!problem) return res.status(404).json({ message: 'Problem not found' });
    res.json(problem);
};

// POST /api/v1/problems/evaluate
export const evaluateCode = async (req, res) => {
    const { code, language, problemId } = req.body;

    if (!code) return res.status(400).json({ message: 'Code is required' });

    // Simulate evaluation delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // Simple heuristic evaluation for demo purposes
    const codeLC = code.toLowerCase();
    let passed = false;
    let output = '';

    // Check for basic programming constructs as a proxy for correctness
    const hasFunction = codeLC.includes('function') || codeLC.includes('fun ') || codeLC.includes('def ');
    const hasReturn = codeLC.includes('return');
    const hasLoop = codeLC.includes('for') || codeLC.includes('while');
    const hasCondition = codeLC.includes('if');
    const lineCount = code.split('\n').filter(l => l.trim().length > 0).length;

    if (lineCount >= 3 && hasFunction && hasReturn) {
        passed = true;
        output = 'All test cases passed! ✓';
    } else if (lineCount >= 2 && (hasLoop || hasCondition)) {
        // Partial pass
        passed = true;
        output = '3/4 test cases passed. Consider edge cases.';
    } else if (lineCount < 2) {
        passed = false;
        output = 'Solution too short. Please write a complete implementation.';
    } else {
        passed = false;
        output = 'Test cases failed. Check your logic and try again.';
    }

    res.json({
        passed,
        output,
        executionTimeMs: Math.floor(Math.random() * 200) + 50,
        language: language || 'unknown'
    });
};
