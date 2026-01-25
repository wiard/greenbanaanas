# ⚡ Ethereum Integration: Enforceable Rules

## Ethereum's Role in Greenbanaanas
```
ETHEREUM = The Contract Layer

What lives here:
├─ Quest contracts (scenario logic)
├─ Challenge verification (provably fair outcomes)
├─ Governance (DAO voting)
├─ Rarity contracts (NFT tier enforcement)
└─ Cross-chain orchestration logic
```

---

## How Greenbanaanas Triggers Ethereum

### Architecture Overview
```
┌─────────────────────────────────────────────────────────┐
│  GREENBANAANAS SERVER (Node.js)                         │
│  ├─ Game logic runs off-chain (fast)                    │
│  ├─ Events trigger on-chain verification (secure)       │
│  └─ Results stored multi-chain                          │
└─────────────────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────────────────┐
│  ORCHESTRATOR (multichain/orchestrator/)                │
│  ├─ Decides which chain for what                        │
│  ├─ Routes calls to appropriate contracts               │
│  └─ Handles cross-chain coordination                    │
└─────────────────────────────────────────────────────────┘
                    ↓
         ┌──────────┴──────────┐
         ↓                     ↓
┌─────────────────┐   ┌─────────────────┐
│  ETHEREUM       │   │  OTHER CHAINS   │
│  Smart Contracts│   │  (Sui, Solana)  │
└─────────────────┘   └─────────────────┘
```

---

## Concrete Use Cases

### 1. Quest Verification

**Scenario:** Player completes AI-generated quest
```javascript
// SERVER SIDE (Off-chain)
async function completeQuest(playerId, questId) {
  // 1. Verify completion locally (fast)
  const verified = await verifyQuestLocally(playerId, questId);
  
  if (!verified) return { success: false };
  
  // 2. Generate proof of completion
  const proof = {
    playerId,
    questId,
    timestamp: Date.now(),
    actions: playerActions, // What they did
    signature: signWithServerKey(data) // Server signs
  };
  
  // 3. Send to Ethereum for permanent verification
  const txHash = await orchestrator.verifyQuestOnChain({
    proof,
    questContract: ETHEREUM_QUEST_CONTRACT
  });
  
  // 4. Wait for confirmation
  await waitForConfirmation(txHash);
  
  // 5. Reward player (after on-chain verification)
  await rewardPlayer(playerId, questReward);
  
  return { success: true, txHash };
}
```

**Ethereum Contract:**
```solidity
// contracts/QuestVerification.sol
pragma solidity ^0.8.0;

contract QuestVerification {
    struct Quest {
        bytes32 questId;
        address player;
        uint256 reward;
        uint256 completedAt;
        bytes32 proofHash;
        bool verified;
    }
    
    mapping(bytes32 => Quest) public quests;
    mapping(address => uint256) public playerQuestCount;
    
    event QuestCompleted(
        bytes32 indexed questId,
        address indexed player,
        uint256 reward,
        uint256 timestamp
    );
    
    function verifyQuest(
        bytes32 questId,
        address player,
        uint256 reward,
        bytes32 proofHash,
        bytes memory signature
    ) external {
        // Verify server signature
        require(verifySignature(proofHash, signature), "Invalid signature");
        
        // Verify not already completed
        require(!quests[questId].verified, "Already verified");
        
        // Store verification
        quests[questId] = Quest({
            questId: questId,
            player: player,
            reward: reward,
            completedAt: block.timestamp,
            proofHash: proofHash,
            verified: true
        });
        
        playerQuestCount[player]++;
        
        emit QuestCompleted(questId, player, reward, block.timestamp);
    }
    
    function getPlayerQuests(address player) 
        external 
        view 
        returns (uint256) 
    {
        return playerQuestCount[player];
    }
}
```

**Why on Ethereum?**
- Quest completion is PROVABLE (can't fake it)
- Immutable record (can verify later)
- Transparent (anyone can audit)

---

### 2. Challenge Stakes

**Scenario:** Two players challenge each other with stakes
```javascript
// SERVER SIDE
async function createChallenge(challengerId, challengedId, stake) {
  // 1. Create challenge contract on Ethereum
  const challengeContract = await orchestrator.createChallengeContract({
    challenger: challengerId,
    challenged: challengedId,
    stakeAmount: stake, // In $ECH
    stakeToken: ECH_TOKEN_ADDRESS,
    arbiter: SERVER_ADDRESS // Server determines winner
  });
  
  // 2. Both players must deposit stakes to contract
  await notifyPlayer(challengerId, "Deposit stake to continue");
  await notifyPlayer(challengedId, "Accept and deposit stake");
  
  // 3. Wait for both deposits (on-chain)
  await challengeContract.waitForDeposits();
  
  // 4. Race happens off-chain (fast gameplay)
  const raceResult = await simulateRace(challengerId, challengedId);
  
  // 5. Server submits result to contract
  await challengeContract.declareWinner(
    raceResult.winnerId,
    raceResult.proof // Signed race data
  );
  
  // 6. Contract automatically pays winner (trustless)
  // Winner gets 2x stake (their stake + loser's stake)
  
  return { winner: raceResult.winnerId, txHash: challengeContract.address };
}
```

**Ethereum Contract:**
```solidity
// contracts/ChallengeStake.sol
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract ChallengeStake {
    IERC20 public echToken;
    
    address public challenger;
    address public challenged;
    uint256 public stakeAmount;
    address public arbiter; // Greenbanaanas server
    
    bool public challengerDeposited;
    bool public challengedDeposited;
    bool public completed;
    
    event StakeDeposited(address indexed player, uint256 amount);
    event ChallengeCompleted(address indexed winner, uint256 payout);
    
    constructor(
        address _challenger,
        address _challenged,
        uint256 _stakeAmount,
        address _echToken,
        address _arbiter
    ) {
        challenger = _challenger;
        challenged = _challenged;
        stakeAmount = _stakeAmount;
        echToken = IERC20(_echToken);
        arbiter = _arbiter;
    }
    
    function depositStake() external {
        require(
            msg.sender == challenger || msg.sender == challenged,
            "Not a participant"
        );
        require(!completed, "Challenge completed");
        
        // Transfer stake to contract
        echToken.transferFrom(msg.sender, address(this), stakeAmount);
        
        if (msg.sender == challenger) {
            challengerDeposited = true;
        } else {
            challengedDeposited = true;
        }
        
        emit StakeDeposited(msg.sender, stakeAmount);
    }
    
    function declareWinner(
        address winner,
        bytes memory proof
    ) external {
        require(msg.sender == arbiter, "Only arbiter");
        require(challengerDeposited && challengedDeposited, "Stakes not deposited");
        require(!completed, "Already completed");
        require(
            winner == challenger || winner == challenged,
            "Invalid winner"
        );
        
        // Winner gets both stakes
        uint256 payout = stakeAmount * 2;
        echToken.transfer(winner, payout);
        
        completed = true;
        
        emit ChallengeCompleted(winner, payout);
    }
    
    function refund() external {
        // If challenge cancelled, refund both
        require(!completed, "Already completed");
        require(msg.sender == arbiter, "Only arbiter");
        
        if (challengerDeposited) {
            echToken.transfer(challenger, stakeAmount);
        }
        if (challengedDeposited) {
            echToken.transfer(challenged, stakeAmount);
        }
        
        completed = true;
    }
}
```

**Why on Ethereum?**
- Stakes are LOCKED (can't be taken back)
- Winner payout is AUTOMATIC (no trust needed)
- Transparent (both players see the contract)

---

### 3. Governance (DAO)

**Scenario:** Community votes on protocol change
```javascript
// SERVER SIDE
async function createProposal(title, description, actions) {
  // 1. Submit proposal to Ethereum governance contract
  const proposalTx = await orchestrator.submitGovernanceProposal({
    title,
    description,
    actions, // What will execute if passed
    proposer: msg.sender,
    votingPeriod: 7 * 24 * 60 * 60 // 7 days
  });
  
  // 2. Server monitors proposal
  const proposalId = proposalTx.events.ProposalCreated.proposalId;
  
  // 3. Players vote (on-chain, weighted by $ECH staked)
  // Votes happen directly on Ethereum
  
  // 4. After voting period, execute if passed
  const result = await orchestrator.executeProposal(proposalId);
  
  if (result.passed) {
    // Apply changes to server configuration
    await applyGovernanceDecision(result.actions);
  }
  
  return { proposalId, passed: result.passed };
}
```

**Ethereum Contract:**
```solidity
// contracts/GreenbananasDAO.sol
pragma solidity ^0.8.0;

contract GreenbananasDAO {
    IERC20 public echToken;
    
    struct Proposal {
        uint256 id;
        address proposer;
        string title;
        string description;
        uint256 forVotes;
        uint256 againstVotes;
        uint256 startTime;
        uint256 endTime;
        bool executed;
        mapping(address => bool) hasVoted;
    }
    
    mapping(uint256 => Proposal) public proposals;
    uint256 public proposalCount;
    
    uint256 public constant VOTING_PERIOD = 7 days;
    uint256 public constant QUORUM = 1000000 * 10**18; // 1M $ECH
    
    event ProposalCreated(uint256 indexed proposalId, address proposer);
    event Voted(uint256 indexed proposalId, address voter, bool support, uint256 weight);
    event ProposalExecuted(uint256 indexed proposalId, bool passed);
    
    function createProposal(
        string memory title,
        string memory description
    ) external returns (uint256) {
        // Require minimum $ECH to propose
        require(
            echToken.balanceOf(msg.sender) >= 100000 * 10**18,
            "Need 100k $ECH to propose"
        );
        
        uint256 proposalId = proposalCount++;
        Proposal storage proposal = proposals[proposalId];
        
        proposal.id = proposalId;
        proposal.proposer = msg.sender;
        proposal.title = title;
        proposal.description = description;
        proposal.startTime = block.timestamp;
        proposal.endTime = block.timestamp + VOTING_PERIOD;
        
        emit ProposalCreated(proposalId, msg.sender);
        
        return proposalId;
    }
    
    function vote(uint256 proposalId, bool support) external {
        Proposal storage proposal = proposals[proposalId];
        
        require(block.timestamp < proposal.endTime, "Voting ended");
        require(!proposal.hasVoted[msg.sender], "Already voted");
        
        uint256 weight = echToken.balanceOf(msg.sender);
        require(weight > 0, "No voting power");
        
        if (support) {
            proposal.forVotes += weight;
        } else {
            proposal.againstVotes += weight;
        }
        
        proposal.hasVoted[msg.sender] = true;
        
        emit Voted(proposalId, msg.sender, support, weight);
    }
    
    function executeProposal(uint256 proposalId) external {
        Proposal storage proposal = proposals[proposalId];
        
        require(block.timestamp >= proposal.endTime, "Voting not ended");
        require(!proposal.executed, "Already executed");
        
        uint256 totalVotes = proposal.forVotes + proposal.againstVotes;
        require(totalVotes >= QUORUM, "Quorum not reached");
        
        bool passed = proposal.forVotes > proposal.againstVotes;
        proposal.executed = true;
        
        emit ProposalExecuted(proposalId, passed);
    }
}
```

**Why on Ethereum?**
- Votes are TRANSPARENT (public record)
- Results are IMMUTABLE (can't change history)
- Execution is TRUSTLESS (smart contract enforces)

---

## Event Flow Examples

### Example 1: Quest Completion (Full Flow)
```
1. PLAYER ACTION (Off-chain)
   └─ Player completes quest in game
   
2. SERVER VERIFICATION (Off-chain)
   └─ Verify quest completion locally
   └─ Generate cryptographic proof
   
3. ETHEREUM TRIGGER (On-chain)
   └─ orchestrator.verifyQuestOnChain()
   └─ Calls QuestVerification.verifyQuest()
   
4. ETHEREUM CONFIRMATION (On-chain)
   └─ Transaction confirmed in block
   └─ Event emitted: QuestCompleted
   
5. SERVER LISTENER (Off-chain)
   └─ Listens for QuestCompleted event
   └─ Updates player balance (+$ECH)
   └─ Updates quest log
   
6. PLAYER NOTIFICATION (Off-chain)
   └─ "Quest verified on-chain! +50 $ECH"
```

### Example 2: Challenge with Stakes (Full Flow)
```
1. PLAYER 1 ISSUES CHALLENGE (Off-chain)
   └─ Sends challenge request to server
   
2. SERVER CREATES CONTRACT (On-chain trigger)
   └─ orchestrator.createChallengeContract()
   └─ Deploys ChallengeStake.sol to Ethereum
   
3. PLAYERS DEPOSIT STAKES (On-chain)
   └─ Player 1: ChallengeStake.depositStake()
   └─ Player 2: ChallengeStake.depositStake()
   └─ Both stakes locked in contract
   
4. RACE SIMULATION (Off-chain)
   └─ Fast gameplay on server
   └─ No blockchain latency
   
5. SERVER DECLARES WINNER (On-chain trigger)
   └─ orchestrator.declareWinner()
   └─ ChallengeStake.declareWinner()
   
6. AUTOMATIC PAYOUT (On-chain)
   └─ Smart contract transfers 2x stake to winner
   └─ Event emitted: ChallengeCompleted
   
7. SERVER UPDATES (Off-chain)
   └─ Update leaderboards
   └─ Update rivalry data
   └─ Notify both players
```

---

## Orchestrator Implementation
```javascript
// multichain/orchestrator/ethereum.js

const { ethers } = require('ethers');

class EthereumAdapter {
  constructor(config) {
    this.provider = new ethers.providers.JsonRpcProvider(config.rpcUrl);
    this.signer = new ethers.Wallet(config.privateKey, this.provider);
    
    // Load contract ABIs
    this.questContract = new ethers.Contract(
      config.questContractAddress,
      questABI,
      this.signer
    );
    
    this.daoContract = new ethers.Contract(
      config.daoContractAddress,
      daoABI,
      this.signer
    );
  }
  
  async verifyQuestOnChain(proof) {
    const { questId, playerId, reward, proofHash, signature } = proof;
    
    const tx = await this.questContract.verifyQuest(
      ethers.utils.id(questId),
      playerId,
      ethers.utils.parseEther(reward.toString()),
      proofHash,
      signature
    );
    
    const receipt = await tx.wait();
    
    return {
      txHash: receipt.transactionHash,
      blockNumber: receipt.blockNumber,
      verified: true
    };
  }
  
  async createChallengeContract(params) {
    const { challenger, challenged, stakeAmount } = params;
    
    const ChallengeFactory = new ethers.ContractFactory(
      challengeABI,
      challengeBytecode,
      this.signer
    );
    
    const contract = await ChallengeFactory.deploy(
      challenger,
      challenged,
      ethers.utils.parseEther(stakeAmount.toString()),
      ECH_TOKEN_ADDRESS,
      this.signer.address // Server is arbiter
    );
    
    await contract.deployed();
    
    return {
      address: contract.address,
      challenger,
      challenged,
      stakeAmount
    };
  }
  
  async listenForEvents() {
    // Listen for quest completions
    this.questContract.on('QuestCompleted', (questId, player, reward, timestamp) => {
      console.log(`Quest completed on-chain: ${questId}`);
      // Update server state
      this.onQuestVerified(questId, player, reward);
    });
    
    // Listen for challenge outcomes
    this.challengeContract.on('ChallengeCompleted', (winner, payout) => {
      console.log(`Challenge completed: ${winner} won ${payout}`);
      this.onChallengeCompleted(winner, payout);
    });
  }
}

module.exports = EthereumAdapter;
```

---

## Gas Optimization Strategy

### Problem: Ethereum gas fees are expensive

**Solution: Batch operations**
```javascript
// Don't verify EVERY quest on-chain
// Instead: Batch multiple quests

async function batchVerifyQuests(quests) {
  // Collect 10 quests
  const batch = quests.slice(0, 10);
  
  // Create Merkle tree of quest proofs
  const merkleTree = createMerkleTree(batch);
  
  // Submit only Merkle root to Ethereum (1 tx instead of 10)
  await questContract.batchVerifyQuests(
    merkleTree.root,
    batch.length
  );
  
  // Players can later prove their quest was in the batch
  // by providing Merkle proof
}
```

**Alternative: Use Layer 2**
```javascript
// Deploy contracts on Arbitrum or Optimism instead
// Same security, 10-100x cheaper gas
const ETHEREUM_L2_CONFIG = {
  network: 'arbitrum',
  rpcUrl: 'https://arb1.arbitrum.io/rpc',
  // Gas is ~0.1 gwei instead of 30+ gwei
};
```

---

## Summary
```
ETHEREUM IN GREENBANAANAS:

What: Smart contracts for enforceable logic
When: Critical verification points
How: Server triggers via orchestrator
Why: Trustless, transparent, immutable

Use Cases:
├─ Quest verification (provable completion)
├─ Challenge stakes (locked funds, auto payout)
├─ Governance (transparent voting)
└─ Rarity enforcement (can't fake legendary)

Flow:
Server → Orchestrator → Ethereum Contract → Event → Server

Optimization:
├─ Batch operations (reduce gas)
├─ Use Layer 2 (Arbitrum/Optimism)
├─ Off-chain gameplay (on-chain verification)
└─ Event-driven architecture (listen for confirmations)
```

**Key Principle:** 
*"Gameplay happens off-chain (fast). Critical verification happens on-chain (secure)."*

