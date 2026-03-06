// @desc    AI Chatbot for student academic help
// @route   POST /api/chatbot/chat
// @access  Private (Student)

const SYSTEM_PROMPT = `You are AcadBot, an intelligent academic advisor for a university's Academic Performance Clustering System. You help students improve their academic performance.

You specialize in:
1. CGPA improvement strategies - study techniques, time management, subject-specific tips
2. Clearing backlogs - how to prioritize, prepare, and pass backlog exams
3. Improving attendance - importance, strategies to maintain consistency
4. Exam preparation - revision techniques, practice tests, mental health during exams
5. Career guidance related to academic performance

Performance Clusters in this system:
- Cluster A (High Performer): CGPA ≥ 8, Attendance ≥ 75%, Internal ≥ 70, No backlogs
- Cluster B (Medium Performer): CGPA ≥ 6.5, Attendance ≥ 65%, Backlogs ≤ 1
- Cluster C (Low Performer): Below Cluster B criteria

Be encouraging, specific, and actionable. Keep responses concise (3-5 sentences or a brief list). Always end with a motivating statement.
Do NOT discuss topics unrelated to academics. If asked about unrelated topics, politely redirect to academic topics.`;

exports.chat = async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    const messages = [
      ...conversationHistory.slice(-10), // Keep last 10 messages for context
      { role: 'user', content: message }
    ];

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 600,
        system: SYSTEM_PROMPT,
        messages
      })
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || 'AI service error');
    }

    const data = await response.json();
    const reply = data.content[0]?.text || 'I apologize, I could not process your request. Please try again.';

    res.json({
      success: true,
      reply,
      usage: data.usage
    });
  } catch (error) {
    console.error('Chatbot error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Chatbot service temporarily unavailable',
      reply: 'I\'m having trouble connecting right now. Please try again in a moment. In the meantime, feel free to check the suggestions on your dashboard!'
    });
  }
};

// @desc    Get suggested questions
// @route   GET /api/chatbot/suggestions
// @access  Private
exports.getSuggestedQuestions = async (req, res) => {
  const suggestions = [
    "How can I improve my CGPA this semester?",
    "What are the best strategies to clear backlogs?",
    "How do I maintain good attendance consistently?",
    "Share tips for preparing for final exams.",
    "How does my performance cluster affect my career?",
    "What study techniques work best for technical subjects?",
    "How to manage time effectively during exam season?",
    "How can I move from Cluster C to Cluster B?"
  ];
  res.json({ success: true, suggestions });
};
