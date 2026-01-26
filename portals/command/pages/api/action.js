export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }
    
    const { id, action, data } = req.body;
    
    try {
        const response = await fetch(`http://localhost:4000/api/gameplay/echo/${id}/action`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action, data })
        });
        const result = await response.json();
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}
