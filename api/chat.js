export default async function handler(req, res) {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // Handle preflight
    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    // Only POST
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { systemPrompt, messages } = req.body;

        if (!systemPrompt) {
            return res.status(400).json({ error: 'Missing system prompt' });
        }

        // Build messages for Claude
        const claudeMessages = (messages || []).map(m => ({
            role: m.role,
            content: m.content
        }));

        // If no messages, start with initial prompt
        if (claudeMessages.length === 0) {
            claudeMessages.push({ role: 'user', content: 'התחל את שיחת האפיון' });
        }

        const apiResponse = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': process.env.ANTHROPIC_API_KEY,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: 'claude-opus-4-20250514',
                max_tokens: 2048,
                system: systemPrompt,
                messages: claudeMessages
            })
        });

        const data = await apiResponse.json();

        if (data.error) {
            console.error('Claude API error:', data.error);
            return res.status(500).json({ error: data.error.message || 'Claude API error' });
        }

        if (!data.content || !data.content[0]) {
            return res.status(500).json({ error: 'Invalid response from Claude' });
        }

        return res.status(200).json({
            response: data.content[0].text
        });

    } catch (error) {
        console.error('Server error:', error);
        return res.status(500).json({ error: error.message || 'Internal server error' });
    }
}
