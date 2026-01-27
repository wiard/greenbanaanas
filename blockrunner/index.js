const express = require('express');
const app = express();

const WALLET = '0xE53eeC2106eb09B85B65cCEA11931Ed095AaE3B1';
const CONTRACTS = {
  'ECH Token': '0x546Ea71Cd94872A7F28F6f7337d6fDDA9E979725',
  'Echo Registry': '0x7b0E4E70cC9b3073319b6A97345ba1faa2f51C9E',
  'Land Registry': '0x4A969270b35c8660809114D668ba9501d5Ab9351',
  'Burner Phone': '0xefEEf503BcB182edE5c29835E630a1bb9F75C3b7',
  'Echo NFT': '0x04b41bB3ab923Ad247fFc4E02F127Bf473d0fAe5'
};

let cache = { chains: null, txs: null, timestamp: 0 };
const CACHE_TTL = 30000;

async function fetchChainData() {
  const chains = {
    bitcoin: { symbol: '₿', color: '#f7931a', price: 0, block: 0 },
    ethereum: { symbol: 'Ξ', color: '#627eea', price: 0, block: 0 },
    solana: { symbol: '◎', color: '#14f195', price: 0, block: 0 },
    cardano: { symbol: '₳', color: '#0033ad', price: 0, block: 0 },
    sui: { symbol: '💧', color: '#6fbcf0', price: 0, block: 0 }
  };

  try {
    const priceRes = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,cardano,sui&vs_currencies=usd&include_24hr_change=true');
    const prices = await priceRes.json();
    
    chains.bitcoin.price = prices.bitcoin?.usd || 0;
    chains.bitcoin.change = prices.bitcoin?.usd_24h_change?.toFixed(2) || 0;
    chains.ethereum.price = prices.ethereum?.usd || 0;
    chains.ethereum.change = prices.ethereum?.usd_24h_change?.toFixed(2) || 0;
    chains.solana.price = prices.solana?.usd || 0;
    chains.solana.change = prices.solana?.usd_24h_change?.toFixed(2) || 0;
    chains.cardano.price = prices.cardano?.usd || 0;
    chains.cardano.change = prices.cardano?.usd_24h_change?.toFixed(2) || 0;
    chains.sui.price = prices.sui?.usd || 0;
    chains.sui.change = prices.sui?.usd_24h_change?.toFixed(2) || 0;

    // Bitcoin block
    try {
      const btcRes = await fetch('https://blockchain.info/latestblock');
      const btcBlock = await btcRes.json();
      chains.bitcoin.block = btcBlock.height;
    } catch (e) {}

    // Ethereum block
    try {
      const ethRes = await fetch('https://api.blockcypher.com/v1/eth/main');
      const ethData = await ethRes.json();
      chains.ethereum.block = ethData.height;
    } catch (e) {}

    // Solana slot
    try {
      const solRes = await fetch('https://api.mainnet-beta.solana.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getSlot' })
      });
      const solData = await solRes.json();
      chains.solana.block = solData.result;
    } catch (e) {}

    // Cardano block
    try {
      const adaRes = await fetch('https://api.koios.rest/api/v1/tip');
      const adaData = await adaRes.json();
      chains.cardano.block = adaData[0]?.block_no;
    } catch (e) {}

    // Sui checkpoint
    try {
      const suiRes = await fetch('https://fullnode.mainnet.sui.io:443', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'sui_getLatestCheckpointSequenceNumber' })
      });
      const suiData = await suiRes.json();
      chains.sui.block = suiData.result;
    } catch (e) {}

  } catch (err) {
    console.error('Chain fetch error:', err.message);
  }

  return chains;
}

async function fetchEthTransactions() {
  const txs = [];
  
  try {
    // Fetch from Sepolia (testnet where contracts are deployed)
    const res = await fetch(`https://api-sepolia.etherscan.io/api?module=account&action=txlist&address=${WALLET}&startblock=0&endblock=99999999&sort=desc&apikey=YourApiKeyToken`);
    const data = await res.json();
    
    if (data.result && Array.isArray(data.result)) {
      for (const tx of data.result.slice(0, 20)) {
        const contractName = Object.entries(CONTRACTS).find(([_, addr]) => 
          addr.toLowerCase() === tx.to?.toLowerCase()
        )?.[0] || null;
        
        txs.push({
          hash: tx.hash,
          from: tx.from,
          to: tx.to,
          value: (parseInt(tx.value) / 1e18).toFixed(4),
          timestamp: new Date(tx.timeStamp * 1000).toLocaleString(),
          status: tx.isError === '0' ? 'success' : 'failed',
          contract: contractName,
          method: tx.functionName?.split('(')[0] || 'transfer'
        });
      }
    }
  } catch (err) {
    console.error('TX fetch error:', err.message);
  }
  
  return txs;
}

async function fetchAllData() {
  if (cache.chains && Date.now() - cache.timestamp < CACHE_TTL) {
    return cache;
  }
  
  const [chains, txs] = await Promise.all([
    fetchChainData(),
    fetchEthTransactions()
  ]);
  
  cache = { chains, txs, timestamp: Date.now() };
  return cache;
}

app.get('/', async (req, res) => {
  const { chains, txs } = await fetchAllData();
  const chainList = Object.entries(chains);

  res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>⛓️ Blockrunner - Greenbanaanas</title>
  <meta http-equiv="refresh" content="30">
  <style>
    * { box-sizing: border-box; }
    body { 
      background: linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 100%); 
      color: #e0e0e0; 
      font-family: 'Courier New', monospace; 
      padding: 20px;
      min-height: 100vh;
    }
    h1, h2 { color: #f4d03f; }
    h1 { text-align: center; font-size: 2.5em; margin-bottom: 10px; }
    h2 { margin-top: 40px; border-bottom: 1px solid #333; padding-bottom: 10px; }
    .subtitle { text-align: center; color: #888; margin-bottom: 30px; }
    .chains { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; }
    .chain-card {
      background: rgba(20, 20, 30, 0.8);
      border: 1px solid #333;
      border-radius: 12px;
      padding: 15px;
    }
    .chain-header { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
    .chain-symbol { font-size: 1.8em; }
    .chain-name { font-weight: bold; text-transform: capitalize; }
    .chain-price { font-size: 1.3em; font-weight: bold; }
    .chain-change { font-size: 0.85em; }
    .positive { color: #14f195; }
    .negative { color: #e74c3c; }
    .chain-block { color: #888; font-size: 0.85em; margin-top: 5px; }
    
    .wallet-box {
      background: rgba(98, 126, 234, 0.1);
      border: 1px solid #627eea;
      border-radius: 8px;
      padding: 15px;
      margin: 20px 0;
    }
    .wallet-label { color: #888; font-size: 0.9em; }
    .wallet-addr { font-family: monospace; color: #627eea; word-break: break-all; }
    
    .contracts { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 10px; margin: 20px 0; }
    .contract-card {
      background: rgba(20, 20, 30, 0.8);
      border: 1px solid #444;
      border-radius: 8px;
      padding: 12px;
    }
    .contract-name { color: #f4d03f; font-weight: bold; }
    .contract-addr { font-size: 0.75em; color: #888; word-break: break-all; }
    
    table { width: 100%; border-collapse: collapse; margin-top: 15px; }
    th, td { border: 1px solid #333; padding: 10px; text-align: left; }
    th { background: #1a1a1a; color: #f4d03f; }
    tr:hover { background: rgba(255,255,255,0.05); }
    .hash { font-family: monospace; font-size: 0.8em; }
    .success { color: #14f195; }
    .failed { color: #e74c3c; }
    .contract-tag { background: #627eea; color: white; padding: 2px 6px; border-radius: 4px; font-size: 0.75em; }
    
    .live-dot {
      display: inline-block; width: 10px; height: 10px;
      background: #14f195; border-radius: 50%; margin-right: 8px;
      animation: pulse 2s infinite;
    }
    @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
    .footer { text-align: center; margin-top: 40px; color: #666; }
    a { color: #627eea; text-decoration: none; }
    a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <h1>⛓️ Blockrunner</h1>
  <p class="subtitle"><span class="live-dot"></span>Live blockchain tracking • Auto-refresh 30s</p>
  
  <div class="chains">
    ${chainList.map(([name, data]) => `
    <div class="chain-card" style="border-color: ${data.color}40;">
      <div class="chain-header">
        <span class="chain-symbol" style="color: ${data.color};">${data.symbol}</span>
        <span class="chain-name" style="color: ${data.color};">${name}</span>
      </div>
      <div class="chain-price">$${data.price?.toLocaleString()}</div>
      <span class="chain-change ${parseFloat(data.change) >= 0 ? 'positive' : 'negative'}">
        ${parseFloat(data.change) >= 0 ? '↑' : '↓'} ${Math.abs(data.change || 0)}%
      </span>
      <div class="chain-block">Block: ${data.block?.toLocaleString() || '...'}</div>
    </div>
    `).join('')}
  </div>

  <h2>🔷 Greenbanaanas Ethereum</h2>
  
  <div class="wallet-box">
    <div class="wallet-label">Deployer Wallet</div>
    <div class="wallet-addr">
      <a href="https://sepolia.etherscan.io/address/${WALLET}" target="_blank">${WALLET}</a>
    </div>
  </div>

  <div class="contracts">
    ${Object.entries(CONTRACTS).map(([name, addr]) => `
    <div class="contract-card">
      <div class="contract-name">${name}</div>
      <div class="contract-addr">
        <a href="https://sepolia.etherscan.io/address/${addr}" target="_blank">${addr}</a>
      </div>
    </div>
    `).join('')}
  </div>

  <h2>📜 Recent Transactions</h2>
  <table>
    <tr>
      <th>Hash</th>
      <th>Method</th>
      <th>To</th>
      <th>Value</th>
      <th>Status</th>
      <th>Time</th>
    </tr>
    ${txs.length > 0 ? txs.map(tx => `
    <tr>
      <td class="hash">
        <a href="https://sepolia.etherscan.io/tx/${tx.hash}" target="_blank">
          ${tx.hash.substring(0, 10)}...
        </a>
      </td>
      <td>${tx.method} ${tx.contract ? `<span class="contract-tag">${tx.contract}</span>` : ''}</td>
      <td class="hash">${tx.to?.substring(0, 10)}...</td>
      <td>${tx.value} ETH</td>
      <td class="${tx.status}">${tx.status}</td>
      <td>${tx.timestamp}</td>
    </tr>
    `).join('') : '<tr><td colspan="6" style="text-align:center;color:#888;">Loading transactions...</td></tr>'}
  </table>

  <div class="footer">
    <p>🍌 Greenbanaanas Blockrunner • Tracking the chains that power the metaverse</p>
  </div>
</body>
</html>
  `);
});

app.get('/api/data', async (req, res) => {
  const data = await fetchAllData();
  res.json(data);
});

app.listen(3098, () => {
  console.log('⛓️ Blockrunner running on port 3098');
});
