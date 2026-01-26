const { ethers } = require('ethers');
const WebSocket = require('ws');
require('dotenv').config();

class BlockchainEventListener {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL);
    this.wsServer = null;
    this.clients = new Set();
  }

  // Start WebSocket server
  startWebSocketServer(port = 3778) {
    this.wsServer = new WebSocket.Server({ port });
    
    this.wsServer.on('connection', (ws) => {
      console.log('📡 Dashboard connected');
      this.clients.add(ws);
      
      ws.on('close', () => {
        this.clients.delete(ws);
        console.log('📡 Dashboard disconnected');
      });
    });
    
    console.log(`🎧 WebSocket server listening on port ${port}`);
  }

  // Broadcast event to all dashboards
  broadcast(event) {
    const message = JSON.stringify(event);
    this.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }

  // Listen to LandRegistry events
  listenToLandRegistry(contractAddress) {
    const abi = [
      "event ParcelClaimed(string indexed parcelId, address indexed owner, uint256 cost)",
      "event ParcelRegistered(string indexed parcelId)"
    ];
    
    const contract = new ethers.Contract(contractAddress, abi, this.provider);
    
    // Listen to ParcelClaimed
    contract.on('ParcelClaimed', (parcelId, owner, cost, event) => {
      console.log('🏗️ Parcel claimed:', parcelId, 'by', owner);
      
      this.broadcast({
        type: 'PARCEL_CLAIMED',
        data: {
          parcelId,
          owner,
          cost: ethers.formatEther(cost),
          txHash: event.log.transactionHash,
          timestamp: Date.now()
        }
      });
    });
    
    console.log('👂 Listening to LandRegistry events...');
  }

  // Listen to BurnerPhone events
  listenToBurnerPhone(contractAddress) {
    const abi = [
      "event PhoneMinted(string indexed phoneId, address indexed owner)"
    ];
    
    const contract = new ethers.Contract(contractAddress, abi, this.provider);
    
    contract.on('PhoneMinted', (phoneId, owner, event) => {
      console.log('📱 Phone minted:', phoneId, 'by', owner);
      
      this.broadcast({
        type: 'PHONE_MINTED',
        data: {
          phoneId,
          owner,
          burned: '500',
          txHash: event.log.transactionHash,
          timestamp: Date.now()
        }
      });
    });
    
    console.log('👂 Listening to BurnerPhone events...');
  }

  // Listen to ECHToken transfers
  listenToTokenTransfers(contractAddress) {
    const abi = [
      "event Transfer(address indexed from, address indexed to, uint256 value)"
    ];
    
    const contract = new ethers.Contract(contractAddress, abi, this.provider);
    
    contract.on('Transfer', (from, to, value, event) => {
      // Filter out minting (from 0x0) and burning (to 0x0)
      if (from === ethers.ZeroAddress) {
        console.log('💰 Minted:', ethers.formatEther(value), '$ECH to', to);
        
        this.broadcast({
          type: 'ECH_MINTED',
          data: {
            to,
            amount: ethers.formatEther(value),
            txHash: event.log.transactionHash,
            timestamp: Date.now()
          }
        });
      } else if (to === ethers.ZeroAddress) {
        console.log('🔥 Burned:', ethers.formatEther(value), '$ECH from', from);
        
        this.broadcast({
          type: 'ECH_BURNED',
          data: {
            from,
            amount: ethers.formatEther(value),
            txHash: event.log.transactionHash,
            timestamp: Date.now()
          }
        });
      }
    });
    
    console.log('👂 Listening to $ECH Token events...');
  }

  // Start all listeners
  start() {
    this.startWebSocketServer();
    
    // Listen to all contracts
    this.listenToLandRegistry(process.env.LAND_REGISTRY_ADDRESS);
    this.listenToBurnerPhone(process.env.BURNER_PHONE_ADDRESS);
    this.listenToTokenTransfers(process.env.ECH_TOKEN_ADDRESS);
    
    console.log('');
    console.log('🎧 Blockchain Event Listener Started!');
    console.log('📊 Dashboards can connect to ws://localhost:3778');
    console.log('⛓️  Monitoring Sepolia testnet...');
  }
}

// Start if run directly
if (require.main === module) {
  const listener = new BlockchainEventListener();
  listener.start();
}

module.exports = BlockchainEventListener;
