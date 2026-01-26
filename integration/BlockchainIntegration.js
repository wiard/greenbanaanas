const { ethers } = require('ethers');

class BlockchainIntegration {
  constructor(config) {
    this.provider = new ethers.JsonRpcProvider(config.rpcUrl);
    this.wallet = new ethers.Wallet(config.privateKey, this.provider);
    
    // Contract ABIs (simplified)
    const echTokenAbi = [
      "function mint(address to, uint256 amount) external",
      "function burn(address from, uint256 amount, string reason) external",
      "function balanceOf(address) view returns (uint256)"
    ];
    
    const echoRegistryAbi = [
      "function recordECHO(address player, uint256 echAmount, uint8 echoType, uint8 rarity, string context, bytes32[] proofs) returns (uint256)",
      "function playerResonance(address) view returns (uint256)"
    ];
    
    // Connect to contracts
    this.echToken = new ethers.Contract(
      config.echTokenAddress,
      echTokenAbi,
      this.wallet
    );
    
    this.echoRegistry = new ethers.Contract(
      config.echoRegistryAddress,
      echoRegistryAbi,
      this.wallet
    );
    
    // ECHO types (matches smart contract)
    this.ECHOTypes = {
      TERRITORY_STAKE: 0,
      LEGENDARY_VICTORY: 3,
      EPIC_VICTORY: 4,
      COOPERATION: 5,
      CHALLENGE_LOST: 8,
      PRIVACY_SEEKER: 10
    };
    
    this.Rarity = {
      COMMON: 0,
      UNCOMMON: 1,
      RARE: 2,
      EPIC: 3,
      LEGENDARY: 4
    };
  }

  // ========================================
  // AUTOMOTOVERSE - Race Rewards
  // ========================================
  
  async onRaceWon(playerWallet, raceData) {
    try {
      const isLegendary = raceData.difficulty === 'legendary';
      const echAmount = isLegendary ? 1000 : 500;
      const rarity = isLegendary ? this.Rarity.LEGENDARY : this.Rarity.EPIC;
      const echoType = isLegendary ? this.ECHOTypes.LEGENDARY_VICTORY : this.ECHOTypes.EPIC_VICTORY;
      
      console.log(`💰 Rewarding ${echAmount} $ECH to ${playerWallet}`);
      
      // Mint $ECH
      const mintTx = await this.echToken.mint(
        playerWallet,
        ethers.parseEther(echAmount.toString())
      );
      await mintTx.wait();
      
      // Record ECHO
      const context = JSON.stringify({
        action: 'race_victory',
        race_id: raceData.raceId,
        difficulty: raceData.difficulty,
        time: raceData.completionTime
      });
      
      const proofs = [ethers.keccak256(ethers.toUtf8Bytes(raceData.raceId))];
      
      const echoTx = await this.echoRegistry.recordECHO(
        playerWallet,
        ethers.parseEther(echAmount.toString()),
        echoType,
        rarity,
        context,
        proofs
      );
      await echoTx.wait();
      
      console.log(`✅ Race reward complete! TX: ${mintTx.hash}`);
      
      return { success: true, echAmount, txHash: mintTx.hash };
    } catch (error) {
      console.error('Error rewarding race:', error);
      return { success: false, error: error.message };
    }
  }

  // ========================================
  // BLOCKAMOTOVERSE - Parcel Staking
  // ========================================
  
  async onParcelStaked(playerWallet, parcelData) {
    try {
      // Calculate daily reward based on parcel age
      const baseReward = 100;
      const blockBonus = parcelData.blockHeight < 100000 ? 1.5 : 1.0;
      const echAmount = Math.floor(baseReward * blockBonus);
      
      const rarity = this._getParcelRarity(parcelData.blockHeight);
      
      console.log(`🏗️ Parcel staking reward: ${echAmount} $ECH`);
      
      // Mint $ECH
      const mintTx = await this.echToken.mint(
        playerWallet,
        ethers.parseEther(echAmount.toString())
      );
      await mintTx.wait();
      
      // Record ECHO
      const context = JSON.stringify({
        action: 'territory_stake',
        parcel_id: parcelData.transaction_id,
        block_height: parcelData.blockHeight,
        coordinates: parcelData.coordinates
      });
      
      const proofs = [ethers.keccak256(ethers.toUtf8Bytes(parcelData.transaction_id))];
      
      const echoTx = await this.echoRegistry.recordECHO(
        playerWallet,
        ethers.parseEther(echAmount.toString()),
        this.ECHOTypes.TERRITORY_STAKE,
        rarity,
        context,
        proofs
      );
      await echoTx.wait();
      
      console.log(`✅ Parcel stake complete!`);
      
      return { success: true, echAmount };
    } catch (error) {
      console.error('Error staking parcel:', error);
      return { success: false, error: error.message };
    }
  }
  
  _getParcelRarity(blockHeight) {
    if (blockHeight < 100000) return this.Rarity.LEGENDARY;
    if (blockHeight < 500000) return this.Rarity.EPIC;
    if (blockHeight < 700000) return this.Rarity.RARE;
    return this.Rarity.COMMON;
  }

  // ========================================
  // BURNER PHONES - Privacy Burn
  // ========================================
  
  async onBurnerPhoneMinted(playerWallet, phoneData) {
    try {
      const burnAmount = 500;
      
      console.log(`📱 Burning ${burnAmount} $ECH for burner phone`);
      
      // Burn $ECH
      const burnTx = await this.echToken.burn(
        playerWallet,
        ethers.parseEther(burnAmount.toString()),
        'burner_phone_minted'
      );
      await burnTx.wait();
      
      // Record ECHO
      const context = JSON.stringify({
        action: 'burner_phone_minted',
        phone_id: phoneData.phoneId,
        expiration_days: 30
      });
      
      const proofs = [ethers.keccak256(ethers.toUtf8Bytes(phoneData.phoneId))];
      
      const echoTx = await this.echoRegistry.recordECHO(
        playerWallet,
        ethers.parseEther(burnAmount.toString()),
        this.ECHOTypes.PRIVACY_SEEKER,
        this.Rarity.RARE,
        context,
        proofs
      );
      await echoTx.wait();
      
      console.log(`✅ Burner phone minted! ${burnAmount} $ECH burned`);
      
      return { success: true, burned: burnAmount };
    } catch (error) {
      console.error('Error minting burner phone:', error);
      return { success: false, error: error.message };
    }
  }

  // ========================================
  // QUERY FUNCTIONS
  // ========================================
  
  async getBalance(playerWallet) {
    const balance = await this.echToken.balanceOf(playerWallet);
    return ethers.formatEther(balance);
  }
  
  async getResonance(playerWallet) {
    const resonance = await this.echoRegistry.playerResonance(playerWallet);
    return Number(resonance);
  }
}

module.exports = BlockchainIntegration;
