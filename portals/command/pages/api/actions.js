export default async function handler(req, res) {
    const { limit = 10 } = req.query;
    try {
        const response = await fetch(`http://localhost:4000/api/gameplay/actions/recent?limit=${limit}`);
        const data = await response.json();
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}
