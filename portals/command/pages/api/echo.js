export default async function handler(req, res) {
    const { id } = req.query;
    try {
        const response = await fetch(`http://localhost:4000/api/gameplay/echo/${id}`);
        const data = await response.json();
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}
