
// Trigger endpoints
const triggerRoutes = require('./routes/trigger');
app.use('/api/trigger', triggerRoutes);

// Blockchain trigger endpoints
app.use('/api/trigger', require('./routes/trigger'));
