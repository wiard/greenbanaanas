import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';

export default function QuestTerminal() {
  const [ws, setWs] = useState(null);
  const [connected, setConnected] = useState(false);
  const [burnerPhone, setBurnerPhone] = useState('');
  const [playerId, setPlayerId] = useState('player_' + Math.random().toString(36).substr(2, 9));
  const [currentQuest, setCurrentQuest] = useState(null);
  const [terminalOutput, setTerminalOutput] = useState([]);
  const [input, setInput] = useState('');
  const terminalRef = useRef(null);

  // WebSocket connection
  useEffect(() => {
    const websocket = new WebSocket('ws://localhost:4000');
    
    websocket.onopen = () => {
      setConnected(true);
      addOutput('> CONNECTED TO GREENBANAANAS METAVERSE', 'success');
      addOutput('> NEURAL LINK ESTABLISHED', 'success');
      addOutput('> AWAITING BURNER PHONE INPUT...', 'info');
    };
    
    websocket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      handleWebSocketMessage(data);
    };
    
    websocket.onclose = () => {
      setConnected(false);
      addOutput('> CONNECTION LOST', 'error');
    };
    
    setWs(websocket);
    
    return () => websocket.close();
  }, []);

  const handleWebSocketMessage = (data) => {
    if (data.type === 'scenario_generated') {
      setCurrentQuest(data.data);
      addOutput('═══════════════════════════════════', 'accent');
      addOutput('  SCENARIO LOCKED IN', 'accent');
      addOutput('═══════════════════════════════════', 'accent');
      addOutput('', 'normal');
      addOutput('NFT: ' + data.data.scenario.nft.name, 'info');
      addOutput('Type: ' + data.data.scenario.scenario_type.toUpperCase(), 'info');
      addOutput('Difficulty: ' + '█'.repeat(data.data.scenario.difficulty) + '░'.repeat(10 - data.data.scenario.difficulty), 'info');
      addOutput('', 'normal');
      addOutput(data.data.scenario.description, 'normal');
    }
  };

  const addOutput = (text, type = 'normal') => {
    setTerminalOutput(prev => [...prev, { text, type, timestamp: Date.now() }]);
  };

  const callBurnerPhone = async () => {
    if (!burnerPhone) {
      addOutput('> ERROR: No phone number entered', 'error');
      return;
    }

    addOutput('> DIALING: ' + burnerPhone + '...', 'info');
    addOutput('> INITIATING SCENARIO GENERATION...', 'info');

    try {
      const response = await fetch('http://localhost:4000/api/scenarios/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: burnerPhone,
          playerId: playerId,
          scenarioType: null // Let phone mapping decide
        })
      });

      const data = await response.json();

      if (data.success) {
        addOutput('> SCENARIO GENERATED SUCCESSFULLY', 'success');
      } else {
        addOutput('> ERROR: ' + data.error, 'error');
      }
    } catch (error) {
      addOutput('> NETWORK ERROR: ' + error.message, 'error');
    }
  };

  const handleCommand = (cmd) => {
    addOutput('> ' + cmd, 'command');

    if (cmd.startsWith('dial ')) {
      const phone = cmd.substring(5);
      setBurnerPhone(phone);
      callBurnerPhone();
    } else if (cmd === 'help') {
      addOutput('', 'normal');
      addOutput('AVAILABLE COMMANDS:', 'accent');
      addOutput('  dial <number>  - Call a burner phone', 'info');
      addOutput('  clear          - Clear terminal', 'info');
      addOutput('  phones         - List available phones', 'info');
      addOutput('  status         - Show current quest', 'info');
      addOutput('', 'normal');
    } else if (cmd === 'clear') {
      setTerminalOutput([]);
    } else if (cmd === 'phones') {
      addOutput('', 'normal');
      addOutput('AVAILABLE BURNER PHONES:', 'accent');
      addOutput('  555-VOID-1337 - COMBAT scenarios', 'info');
      addOutput('  555-VOID-2048 - PUZZLE scenarios', 'info');
      addOutput('  555-VOID-3141 - EXPLORATION scenarios', 'info');
      addOutput('  555-VOID-4242 - SOCIAL scenarios', 'info');
      addOutput('', 'normal');
    } else if (cmd === 'status') {
      if (currentQuest) {
        addOutput('', 'normal');
        addOutput('CURRENT QUEST:', 'accent');
        addOutput('  ID: ' + currentQuest.quest.id, 'info');
        addOutput('  Title: ' + currentQuest.scenario.title, 'info');
        addOutput('  Status: ' + currentQuest.quest.state.status, 'info');
        addOutput('', 'normal');
      } else {
        addOutput('> No active quest', 'error');
      }
    } else {
      addOutput('> Unknown command. Type "help" for available commands.', 'error');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) {
      handleCommand(input.trim());
      setInput('');
    }
  };

  // Auto scroll
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminalOutput]);

  return (
    <>
      <Head>
        <title>Quest Terminal - Greenbanaanas</title>
      </Head>

      <div style={{
        width: '100vw',
        height: '100vh',
        backgroundColor: '#000',
        color: '#00ff00',
        fontFamily: 'monospace',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          padding: '20px',
          borderBottom: '2px solid #00ff00',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '24px' }}>GREENBANAANAS QUEST TERMINAL</h1>
            <div style={{ fontSize: '12px', opacity: 0.7, marginTop: '5px' }}>
              Player ID: {playerId}
            </div>
          </div>
          <div style={{
            padding: '5px 15px',
            border: '1px solid ' + (connected ? '#00ff00' : '#ff0000'),
            color: connected ? '#00ff00' : '#ff0000',
            fontSize: '12px'
          }}>
            {connected ? '● ONLINE' : '○ OFFLINE'}
          </div>
        </div>

        {/* Terminal Output */}
        <div
          ref={terminalRef}
          style={{
            flex: 1,
            padding: '20px',
            overflow: 'auto',
            whiteSpace: 'pre-wrap',
            fontFamily: 'Courier New, monospace'
          }}
        >
          {terminalOutput.map((line, i) => (
            <div
              key={i}
              style={{
                marginBottom: '4px',
                color: 
                  line.type === 'error' ? '#ff0000' :
                  line.type === 'success' ? '#00ff00' :
                  line.type === 'accent' ? '#00ffff' :
                  line.type === 'info' ? '#ffff00' :
                  line.type === 'command' ? '#00ff00' :
                  '#00ff00',
                fontWeight: line.type === 'accent' ? 'bold' : 'normal'
              }}
            >
              {line.text}
            </div>
          ))}
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} style={{
          borderTop: '2px solid #00ff00',
          padding: '15px 20px',
          display: 'flex',
          gap: '10px'
        }}>
          <span style={{ color: '#00ff00' }}>{'>'}</span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type 'help' for commands..."
            autoFocus
            style={{
              flex: 1,
              backgroundColor: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#00ff00',
              fontFamily: 'Courier New, monospace',
              fontSize: '16px'
            }}
          />
        </form>
      </div>
    </>
  );
}
