const BlockchainIntegration = require('../integration/BlockchainIntegration');
require('dotenv').config();

const blockchain = new BlockchainIntegration({
  rpcUrl: process.env.SEPOLIA_RPC_URL,
  privateKey: process.env.MINTER_PRIVATE_KEY,
  echTokenAddress: process.env.ECH_TOKEN_ADDRESS,
  echoRegistryAddress: process.env.ECHO_REGISTRY_ADDRESS
});

module.exports = { blockchain };
