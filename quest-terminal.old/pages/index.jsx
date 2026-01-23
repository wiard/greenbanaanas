import { useState, useEffect, useRef } from 'react';
import Head from 'next/head';

export default function QuestTerminal() {
  const [ws, setWs] = useState(null);
  const [connected, setConnected] = useState(false);
  const [playerId, setPlayerId] = useState('');
  const [currentQuest, setCurrentQuest] = useState(null);
  const [terminalOutput, setTerminalOutput] = useState([]);
  const [input, setInput] = useState('');
  const [generating, setGenerating] = useState(false);
  const terminalRef = useRef(null);

  useEffect(() => {
    setPlayerId('player_' + Math.random().toString(36).substr(2, 9));
  }, []);

  useEffect(() => {
    if (!playerId || typeof window === 'undefined') return;
    
    const wsUrl = `wss://${window.location.host}/ws`;
    const websocket = new WebSocket(wsUrl);
    
    websocket.onopen = () => {
      setConnected(true);
      addOutput('> CONNECTED TO GREENBANAANAS METAVERSE', 'success');
      addOutput('> NEURAL LINK ESTABLISHED', 'success');
      addOutput('> AI SCENARIO GENERATOR: ONLINE', 'success');
      addOutput('> Type "help" for commands', 'info');
      addOutput('', 'normal');
    };
    
    websocket.onclose = () => {
      setConnected(false);
    };
    
    setWs(websocket);
    return () => websocket.close();
  }, [playerId]);

  const addOutput = (text, type = 'normal') => {
    setTerminalOutput(prev => [...prev, { text, type, id: Date.now() + Math.random() }]);
  };

  const generateScenarioWithAI = async (phone, scenarioType) => {
    setGenerating(true);
    addOutput('', 'normal');
    addOutput('> INITIALIZING AI SCENARIO GENERATOR...', 'accent');
    
    try {
      // Get NFT
      const nftResponse = await fetch('/api/nfts');
      const nftData = await nftResponse.json();
      const nft = nftData.nfts[Math.floor(Math.random() * nftData.nfts.length)];
      
      addOutput('> NFT: ' + nft.name, 'success');
      addOutput('> Personality: ' + (nft.attention_matrix?.personality || 'enigmatic'), 'info');
      addOutput('> Generating...', 'info');
      addOutput('', 'normal');
      
      const difficulty = Math.floor(Math.random() * 5) + 5;
      
      // Call AI proxy endpoint with streaming
      const response = await fetch('/api/ai-scenarios/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nft, scenarioType, difficulty, playerId, phone })
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = JSON.parse(line.slice(6));
            
            if (data.type === 'text') {
              addOutput(data.text, 'accent');
            } else if (data.type === 'done') {
              addOutput('', 'normal');
              addOutput('> SCENARIO GENERATED', 'success');
            } else if (data.type === 'error') {
              addOutput('> ERROR: ' + data.error, 'error');
            }
          }
        }
      }
      
    } catch (error) {
      addOutput('> ERROR: ' + error.message, 'error');
    } finally {
      setGenerating(false);
    }
  };

  const callBurnerPhone = async (phone) => {
    if (generating) {
      addOutput('> AI BUSY', 'error');
      return;
    }

    addOutput('> DIALING: ' + phone + '...', 'info');
    
    const phoneMap = {
      '555-VOID-1337': 'combat',
      '555-VOID-2048': 'puzzle',
      '555-VOID-3141': 'exploration',
      '555-VOID-4242': 'social'
    };
    
    await generateScenarioWithAI(phone, phoneMap[phone] || 'exploration');
  };

  const handleCommand = (cmd) => {
    addOutput('> ' + cmd, 'command');

    if (cmd.startsWith('dial ')) {
      callBurnerPhone(cmd.substring(5).trim());
    } else if (cmd === 'help') {
      addOutput('', 'normal');
      addOutput('AI-POWERED COMMANDS:', 'accent');
      addOutput('  dial <number>  - Generate AI scenario', 'info');
      addOutput('  phones         - List burner phones', 'info');
      addOutput('  clear          - Clear terminal', 'info');
      addOutput('', 'normal');
    } else if (cmd === 'clear') {
      setTerminalOutput([]);
    } else if (cmd === 'phones') {
      addOutput('', 'normal');
      addOutput('AI-POWERED BURNER PHONES:', 'accent');
      addOutput('  555-VOID-1337 - COMBAT', 'info');
      addOutput('  555-VOID-2048 - PUZZLE', 'info');
      addOutput('  555-VOID-3141 - EXPLORATION', 'info');
      addOutput('  555-VOID-4242 - SOCIAL', 'info');
      addOutput('', 'normal');
    } else {
      addOutput('> Unknown command', 'error');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim() && !generating) {
      handleCommand(input.trim());
      setInput('');
    }
  };

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminalOutput]);

  if (!playerId) return null;

  return (
    <>
      <Head>
        <title>Quest Terminal - AI</title>
      </Head>

      <div style={{
        width: '100vw',
        height: '100vh',
        backgroundColor: '#000',
        color: '#00ff00',
        fontFamily: 'monospace',
        display: 'flex',
        flexDirection: 'column'
      }}>
        <div style={{
          padding: '20px',
          borderBottom: '2px solid #00ff00',
          display: 'flex',
          justifyContent: 'space-between'
        }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '24px' }}>GREENBANAANAS QUEST TERMINAL</h1>
            <div style={{ fontSize: '12px', opacity: 0.7, marginTop: '5px' }}>
              Player: {playerId} | AI: {generating ? 'GENERATING...' : 'READY'}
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

        <div ref={terminalRef} style={{
          flex: 1,
          padding: '20px',
          overflow: 'auto',
          whiteSpace: 'pre-wrap',
          fontFamily: 'Courier New, monospace',
          fontSize: '14px',
          lineHeight: '1.4'
        }}>
          {terminalOutput.map((line) => (
            <span key={line.id} style={{
              color: 
                line.type === 'error' ? '#ff0000' :
                line.type === 'success' ? '#00ff00' :
                line.type === 'accent' ? '#00ffff' :
                line.type === 'info' ? '#ffff00' :
                '#00ff00',
              fontWeight: line.type === 'accent' ? 'bold' : 'normal'
            }}>
              {line.text}
            </span>
          ))}
        </div>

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
            placeholder={generating ? "AI generating..." : "Type 'help'"}
            autoFocus
            disabled={generating}
            style={{
              flex: 1,
              backgroundColor: 'transparent',
              border: 'none',
              outline: 'none',
              color: generating ? '#666' : '#00ff00',
              fontFamily: 'Courier New, monospace',
              fontSize: '16px'
            }}
          />
        </form>
      </div>
    </>
  );
}
