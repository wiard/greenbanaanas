const EventEmitter = require('events');

class GameEngine extends EventEmitter {
    constructor({ db, wsServer }) {
        super();
        this.db = db;
        this.ws = wsServer;
        this.tickInterval = null;
        this.tickCount = 0;
        console.log('🎮 Game Engine initialized');
    }
    
    start() {
        if (this.tickInterval) {
            console.log('⚠️  Game Engine already running');
            return;
        }
        console.log('🎮 Game Engine starting...');
        this.tickInterval = setInterval(() => this.tick(), 10000);
        console.log('✅ Game Engine started (10s tick)');
    }
    
    stop() {
        if (this.tickInterval) {
            clearInterval(this.tickInterval);
            this.tickInterval = null;
            console.log('🛑 Game Engine stopped');
        }
    }
    
    async tick() {
        this.tickCount++;
        console.log(`🎮 Game tick #${this.tickCount}`);
        try {
            await this.regenerateEnergy();
            if (this.tickCount % 3 === 0) await this.processAutonomousActions();
            await this.broadcastGameState();
        } catch (error) {
            console.error('❌ Game tick error:', error);
        }
    }
    
    async regenerateEnergy() {
        const result = await this.db.query(`
            UPDATE echoes SET energy = LEAST(100, energy + 1), last_energy_regen_at = NOW()
            WHERE last_energy_regen_at < NOW() - INTERVAL '5 minutes' AND energy < 100
            RETURNING id, token_id, name, energy
        `);
        if (result.rows.length > 0) {
            console.log(`⚡ Regenerated energy for ${result.rows.length} echoes`);
            for (const echo of result.rows) {
                this.broadcast({ type: 'ENERGY_REGEN', echoId: echo.token_id, energy: echo.energy });
            }
        }
    }
    
    async processAutonomousActions() {
        const idleEchoes = await this.db.query(`
            SELECT * FROM echoes WHERE current_activity = 'idle' AND energy >= 30
            AND last_action_at < NOW() - INTERVAL '2 minutes' LIMIT 5
        `);
        console.log(`🤖 Processing ${idleEchoes.rows.length} autonomous actions`);
        for (const echo of idleEchoes.rows) {
            const action = this.decideAction(echo);
            if (action) await this.executeAction(echo.id, action);
        }
    }
    
    decideAction(echo) {
        const zones = ['void_hub', 'automotoverse', 'blockamotoverse', 'burnerphone'];
        return { type: 'move', data: { zone: zones[Math.floor(Math.random() * zones.length)] } };
    }
    
    async executeAction(echoId, action) {
        console.log(`🎬 Echo ${echoId} performing: ${action.type}`);
        const echo = await this.db.query(`SELECT * FROM echoes WHERE id = $1`, [echoId]);
        if (echo.rows.length === 0) return { success: false, reason: 'echo_not_found' };
        
        const echoData = echo.rows[0];
        const energyCost = 10;
        if (echoData.energy < energyCost) return { success: false, reason: 'insufficient_energy' };
        
        let result;
        if (action.type === 'move') {
            await this.db.query(`UPDATE echoes SET current_zone = $1, current_activity = 'idle' WHERE id = $2`, [action.data.zone, echoId]);
            result = { success: true, message: `Moved to ${action.data.zone}`, zone: action.data.zone, reputationGain: 1, experienceGain: 5 };
        } else if (action.type === 'rest') {
            await this.db.query(`UPDATE echoes SET energy = LEAST(100, energy + 20), current_activity = 'resting' WHERE id = $1`, [echoId]);
            result = { success: true, message: 'Rested and recovered energy', energyGain: 20 };
        } else if (action.type === 'explore') {
            await this.db.query(`UPDATE echoes SET reputation = reputation + 5, experience = experience + 10 WHERE id = $1`, [echoId]);
            result = { success: true, message: 'Explored the area', reputationGain: 5, experienceGain: 10 };
        }
        
        await this.db.query(`UPDATE echoes SET energy = energy - $1, last_action_at = NOW() WHERE id = $2`, [energyCost, echoId]);
        await this.db.query(`
            INSERT INTO echo_actions (echo_id, action_type, action_data, energy_cost, reputation_change, experience_gain, zone, success, result_data)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        `, [echoId, action.type, JSON.stringify(action.data), energyCost, result.reputationGain || 0, result.experienceGain || 0, echoData.current_zone, result.success, JSON.stringify(result)]);
        
        this.broadcast({ type: 'ECHO_ACTION', echoId: echoData.token_id, action: action.type, result });
        return result;
    }
    
    broadcast(data) {
        if (this.ws && this.ws.clients) {
            this.ws.clients.forEach(client => {
                if (client.readyState === 1) client.send(JSON.stringify(data));
            });
        }
    }
    
    async broadcastGameState() {
        const stats = await this.getGameStats();
        this.broadcast({ type: 'GAME_STATE', stats, tick: this.tickCount });
    }
    
    async getGameStats() {
        const result = await this.db.query(`
            SELECT 
                (SELECT COUNT(*) FROM echoes) as total_echoes,
                (SELECT COUNT(*) FROM echoes WHERE current_activity != 'idle') as active_echoes,
                (SELECT COUNT(*) FROM quests WHERE status = 'active') as active_quests,
                (SELECT AVG(energy) FROM echoes) as avg_energy,
                (SELECT AVG(reputation) FROM echoes) as avg_reputation
        `);
        return result.rows[0];
    }
    
    async joinQuest(echoId, questId) {
        const echo = await this.db.query(`SELECT * FROM echoes WHERE id = $1`, [echoId]);
        const quest = await this.db.query(`SELECT * FROM quests WHERE quest_id = $1`, [questId]);
        if (echo.rows.length === 0 || quest.rows.length === 0) return { success: false, reason: 'not_found' };
        
        const echoData = echo.rows[0];
        const questData = quest.rows[0];
        if (echoData.level < questData.min_level) return { success: false, reason: 'level_too_low' };
        if (echoData.reputation < questData.min_reputation) return { success: false, reason: 'reputation_too_low' };
        if (echoData.energy < questData.min_energy) return { success: false, reason: 'insufficient_energy' };
        
        await this.db.query(`INSERT INTO quest_participants (quest_id, echo_id) VALUES ($1, $2) ON CONFLICT (quest_id, echo_id) DO NOTHING`, [questId, echoId]);
        await this.db.query(`UPDATE quests SET current_participants = current_participants + 1 WHERE quest_id = $1`, [questId]);
        await this.db.query(`UPDATE echoes SET current_activity = 'questing' WHERE id = $1`, [echoId]);
        this.broadcast({ type: 'QUEST_JOINED', echoId: echoData.token_id, questId });
        return { success: true, quest_id: questId };
    }
}

module.exports = GameEngine;
