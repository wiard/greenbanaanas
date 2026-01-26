import { useEffect, useRef } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';

export default function TerminalComponent() {
    const terminalRef = useRef(null);
    
    useEffect(() => {
        const term = new Terminal({
            cursorBlink: true,
            theme: {
                background: '#000000',
                foreground: '#00ff00',
                cursor: '#00ff00',
                selection: '#00ff0044'
            },
            fontSize: 14,
            fontFamily: 'Courier New, monospace'
        });
        
        const fitAddon = new FitAddon();
        term.loadAddon(fitAddon);
        term.open(terminalRef.current);
        fitAddon.fit();
        
        term.writeln('');
        term.writeln('╔═══════════════════════════════════════════════════════════╗');
        term.writeln('║  GREENBANAANAS COMMAND CENTER v1.0                        ║');
        term.writeln('║  Blockchain Gaming Economy - Gameplay System              ║');
        term.writeln('╚═══════════════════════════════════════════════════════════╝');
        term.writeln('');
        term.writeln('Type "help" for available commands');
        term.writeln('');
        term.write('> ');
        
        let currentCommand = '';
        
        term.onData(data => {
            if (data === '\r') {
                term.writeln('');
                handleCommand(term, currentCommand.trim());
                currentCommand = '';
                term.write('> ');
            } else if (data === '\u007F') {
                if (currentCommand.length > 0) {
                    currentCommand = currentCommand.slice(0, -1);
                    term.write('\b \b');
                }
            } else if (data >= ' ' && data <= '~') {
                currentCommand += data;
                term.write(data);
            }
        });
        
        const handleResize = () => fitAddon.fit();
        window.addEventListener('resize', handleResize);
        
        return () => {
            window.removeEventListener('resize', handleResize);
            term.dispose();
        };
    }, []);
    
    async function handleCommand(term, command) {
        const parts = command.split(' ');
        const cmd = parts[0].toLowerCase();
        const args = parts.slice(1);
        
        try {
            switch(cmd) {
                case 'help':
                    term.writeln('Available commands:');
                    term.writeln('  echoes                - List all ECHOs');
                    term.writeln('  echo <id>             - Show ECHO details');
                    term.writeln('  action <id> <action>  - Perform action (move, rest, explore)');
                    term.writeln('  quests                - List available quests');
                    term.writeln('  stats                 - Show game statistics');
                    term.writeln('  actions               - Show recent actions');
                    term.writeln('  clear                 - Clear terminal');
                    break;
                    
                case 'echoes':
                    const echoes = await fetch('/api/echoes').then(r => r.json());
                    term.writeln('');
                    term.writeln('ID  | Name         | Energy | Rep  | Level | Zone         | Activity');
                    term.writeln('─────────────────────────────────────────────────────────────────────');
                    echoes.forEach(e => {
                        term.writeln(
                            `${String(e.token_id).padEnd(4)}| ` +
                            `${e.name.padEnd(13)}| ` +
                            `${String(e.energy).padEnd(7)}| ` +
                            `${String(e.reputation).padEnd(5)}| ` +
                            `${String(e.level).padEnd(6)}| ` +
                            `${e.current_zone.padEnd(13)}| ` +
                            `${e.current_activity}`
                        );
                    });
                    term.writeln('');
                    break;
                    
                case 'echo':
                    if (!args[0]) {
                        term.writeln('Usage: echo <token_id>');
                        break;
                    }
                    const echo = await fetch(`/api/echo?id=${args[0]}`).then(r => r.json());
                    term.writeln('');
                    term.writeln(`ECHO #${echo.token_id} - ${echo.name}`);
                    term.writeln(`Owner:      ${echo.owner_address}`);
                    term.writeln(`Energy:     ${echo.energy}/100`);
                    term.writeln(`Reputation: ${echo.reputation}`);
                    term.writeln(`Level:      ${echo.level}`);
                    term.writeln(`Experience: ${echo.experience}`);
                    term.writeln(`Zone:       ${echo.current_zone}`);
                    term.writeln(`Activity:   ${echo.current_activity}`);
                    term.writeln('');
                    term.writeln('AI Attention Profile:');
                    Object.entries(echo.attention_profile).forEach(([key, val]) => {
                        term.writeln(`  ${key.padEnd(15)}: ${(val * 100).toFixed(0)}%`);
                    });
                    term.writeln('');
                    break;
                    
                case 'action':
                    if (!args[0] || !args[1]) {
                        term.writeln('Usage: action <token_id> <action>');
                        term.writeln('Actions: move, rest, explore');
                        break;
                    }
                    const result = await fetch('/api/action', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ id: args[0], action: args[1], data: {} })
                    }).then(r => r.json());
                    
                    if (result.success) {
                        term.writeln(`✓ ${result.message || 'Action completed'}`);
                        if (result.reputationGain) term.writeln(`  +${result.reputationGain} reputation`);
                        if (result.experienceGain) term.writeln(`  +${result.experienceGain} experience`);
                    } else {
                        term.writeln(`✗ Failed: ${result.reason}`);
                    }
                    break;
                    
                case 'quests':
                    const quests = await fetch('/api/quests').then(r => r.json());
                    term.writeln('');
                    term.writeln('Available Quests:');
                    term.writeln('');
                    quests.forEach(q => {
                        term.writeln(`[${q.quest_id}] ${q.title}`);
                        term.writeln(`  Type: ${q.type} | Difficulty: ${q.difficulty}`);
                        term.writeln(`  Reward: ${q.reward_ech} $ECH, ${q.reward_reputation} rep`);
                        term.writeln(`  Participants: ${q.current_participants}${q.max_participants ? '/' + q.max_participants : ''}`);
                        term.writeln('');
                    });
                    break;
                    
                case 'stats':
                    const stats = await fetch('/api/stats').then(r => r.json());
                    term.writeln('');
                    term.writeln('Game Statistics:');
                    term.writeln(`  Total ECHOs:     ${stats.total_echoes}`);
                    term.writeln(`  Active ECHOs:    ${stats.active_echoes}`);
                    term.writeln(`  Active Quests:   ${stats.active_quests}`);
                    term.writeln(`  Avg Energy:      ${parseFloat(stats.avg_energy).toFixed(1)}`);
                    term.writeln(`  Avg Reputation:  ${parseFloat(stats.avg_reputation).toFixed(0)}`);
                    term.writeln('');
                    break;
                    
                case 'actions':
                    const actions = await fetch('/api/actions?limit=10').then(r => r.json());
                    term.writeln('');
                    term.writeln('Recent Actions:');
                    term.writeln('');
                    actions.forEach(a => {
                        const time = new Date(a.created_at).toLocaleTimeString();
                        term.writeln(`[${time}] ${a.echo_name} - ${a.action_type}`);
                        if (a.zone) term.writeln(`  Zone: ${a.zone}`);
                    });
                    term.writeln('');
                    break;
                    
                case 'clear':
                    term.clear();
                    break;
                    
                case '':
                    break;
                    
                default:
                    term.writeln(`Unknown command: ${cmd}`);
                    term.writeln('Type "help" for available commands');
            }
        } catch (error) {
            term.writeln(`Error: ${error.message}`);
        }
    }
    
    return (
        <div 
            ref={terminalRef} 
            style={{ 
                height: 'calc(100vh - 150px)',
                border: '2px solid #0f0',
                padding: '10px'
            }}
        />
    );
}
