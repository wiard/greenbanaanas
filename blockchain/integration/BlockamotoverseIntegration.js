const { ethers } = require('ethers');

class BlockamotoverseIntegration {
  constructor(config) {
    this.provider = new ethers.JsonRpcProvider(config.rpcUrl);
    this.wallet = new ethers.Wallet(config.privateKey, this.provider);
    
    // Contract ABIs
    const landRegistryAbi = [
      "function registerParcel(string parcelId, string txid, int256 x, int256 y, uint256 size, uint256 blockHeight, uint256 valueSatoshis, uint8 parcelType) external",
      "function registerTerritory(string territoryId, string blockHash, uint256 blockHeight, int256 minX, int256 maxX, int256 minY, int256 maxY) external",
      "function claimParcel(string parcelId) external",
      "function upgradeParcel(string parcelId) external",
      "function getParcel(string parcelId) external view returns (tuple(string parcelId, string txid, int256 x, int256 y, uint256 size, address owner, uint8 status, uint8 parcelType, uint256 blockHeight, uint256 valueSatoshis, uint256 claimedAt, uint256 lastUpgradeAt, string buildingHash, uint256 buildingLevel))",
      "function getOwnerParcels(address owner) external view returns (string[])",
      "function getTotalParcels() external view returns (uint256)",
      "function getTotalTerritories() external view returns (uint256)"
    ];
    
    this.landRegistry = new ethers.Contract(
      config.landRegistryAddress,
      landRegistryAbi,
      this.wallet
    );
    
    // Parcel types
    this.ParcelType = {
      VACANT: 0,
      RESIDENTIAL: 1,
      COMMERCIAL: 2,
      INDUSTRIAL: 3,
      AGRICULTURAL: 4
    };
  }

  // ============================================
  // REGISTER PARCEL (from Bitcoin)
  // ============================================
  
  async registerParcelFromBitcoin(bitcoinParcel) {
    try {
      console.log(`🏗️ Registering parcel from Bitcoin: ${bitcoinParcel.txid}`);
      
      const parcelType = this._mapBitcoinTypeToEnum(bitcoinParcel.type);
      
      const tx = await this.landRegistry.registerParcel(
        bitcoinParcel.id,
        bitcoinParcel.txid,
        bitcoinParcel.coordinates.x,
        bitcoinParcel.coordinates.y,
        bitcoinParcel.size,
        bitcoinParcel.genesis.block_height,
        BigInt(bitcoinParcel.value_satoshis),
        parcelType
      );
      
      await tx.wait();
      
      console.log(`✅ Parcel registered on-chain: ${bitcoinParcel.id}`);
      
      return {
        success: true,
        parcelId: bitcoinParcel.id,
        txHash: tx.hash
      };
      
    } catch (error) {
      console.error('Error registering parcel:', error);
      return { success: false, error: error.message };
    }
  }

  // ============================================
  // REGISTER TERRITORY (from Bitcoin Block)
  // ============================================
  
  async registerTerritoryFromBlock(bitcoinTerritory) {
    try {
      console.log(`🗺️ Registering territory: ${bitcoinTerritory.block_hash}`);
      
      const tx = await this.landRegistry.registerTerritory(
        bitcoinTerritory.territory_id,
        bitcoinTerritory.block_hash,
        bitcoinTerritory.block_height,
        bitcoinTerritory.bounds.min_x,
        bitcoinTerritory.bounds.max_x,
        bitcoinTerritory.bounds.min_y,
        bitcoinTerritory.bounds.max_y
      );
      
      await tx.wait();
      
      console.log(`✅ Territory registered: ${bitcoinTerritory.territory_id}`);
      
      return {
        success: true,
        territoryId: bitcoinTerritory.territory_id,
        txHash: tx.hash
      };
      
    } catch (error) {
      console.error('Error registering territory:', error);
      return { success: false, error: error.message };
    }
  }

  // ============================================
  // CLAIM PARCEL (costs 500 $ECH)
  // ============================================
  
  async claimParcel(parcelId, playerWallet) {
    try {
      console.log(`💰 Player ${playerWallet} claiming parcel ${parcelId}...`);
      
      // Note: Player needs to call this themselves from frontend
      // This is just for backend-initiated claims (e.g., rewards)
      
      const tx = await this.landRegistry.claimParcel(parcelId);
      await tx.wait();
      
      console.log(`✅ Parcel claimed! Cost: 500 $ECH`);
      
      return {
        success: true,
        parcelId,
        cost: 500,
        txHash: tx.hash
      };
      
    } catch (error) {
      console.error('Error claiming parcel:', error);
      return { success: false, error: error.message };
    }
  }

  // ============================================
  // QUERY FUNCTIONS
  // ============================================
  
  async getParcel(parcelId) {
    try {
      const parcel = await this.landRegistry.getParcel(parcelId);
      
      return {
        parcelId: parcel.parcelId,
        txid: parcel.txid,
        x: Number(parcel.x),
        y: Number(parcel.y),
        size: Number(parcel.size),
        owner: parcel.owner,
        status: Number(parcel.status),
        type: Number(parcel.parcelType),
        blockHeight: Number(parcel.blockHeight),
        valueSatoshis: parcel.valueSatoshis.toString(),
        claimedAt: Number(parcel.claimedAt),
        buildingLevel: Number(parcel.buildingLevel)
      };
    } catch (error) {
      console.error('Error getting parcel:', error);
      return null;
    }
  }
  
  async getOwnerParcels(ownerAddress) {
    try {
      const parcelIds = await this.landRegistry.getOwnerParcels(ownerAddress);
      return parcelIds;
    } catch (error) {
      console.error('Error getting owner parcels:', error);
      return [];
    }
  }
  
  async getTotalStats() {
    try {
      const totalParcels = await this.landRegistry.getTotalParcels();
      const totalTerritories = await this.landRegistry.getTotalTerritories();
      
      return {
        totalParcels: Number(totalParcels),
        totalTerritories: Number(totalTerritories)
      };
    } catch (error) {
      console.error('Error getting stats:', error);
      return { totalParcels: 0, totalTerritories: 0 };
    }
  }

  // ============================================
  // HELPER FUNCTIONS
  // ============================================
  
  _mapBitcoinTypeToEnum(bitcoinType) {
    const typeMap = {
      'residential': this.ParcelType.RESIDENTIAL,
      'commercial': this.ParcelType.COMMERCIAL,
      'industrial': this.ParcelType.INDUSTRIAL,
      'agricultural': this.ParcelType.AGRICULTURAL,
      'vacant': this.ParcelType.VACANT
    };
    
    return typeMap[bitcoinType] || this.ParcelType.VACANT;
  }
}

module.exports = BlockamotoverseIntegration;
