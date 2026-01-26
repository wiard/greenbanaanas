const { ethers } = require('ethers');

class BurnerPhoneIntegration {
  constructor(config) {
    this.provider = new ethers.JsonRpcProvider(config.rpcUrl);
    this.wallet = new ethers.Wallet(config.privateKey, this.provider);
    
    const burnerPhoneAbi = [
      "function mintBurnerPhone(string phoneId) external",
      "function usePhone(string phoneId, string action) external",
      "function selfDestruct(string phoneId) external",
      "function getPhone(string phoneId) external view returns (tuple(string phoneId, address owner, uint256 mintedAt, uint256 expiresAt, bool active, uint256 messagesCount, uint256 transactionsCount, string metadataHash))",
      "function getOwnerPhones(address owner) external view returns (string[])",
      "function isPhoneActive(string phoneId) external view returns (bool)",
      "function getStats() external view returns (uint256 totalMinted, uint256 totalBurned)"
    ];
    
    this.burnerPhone = new ethers.Contract(
      config.burnerPhoneAddress,
      burnerPhoneAbi,
      this.wallet
    );
  }

  async mintPhone(phoneId) {
    try {
      console.log(`📱 Minting burner phone: ${phoneId}...`);
      
      const tx = await this.burnerPhone.mintBurnerPhone(phoneId);
      await tx.wait();
      
      console.log(`✅ Burner phone minted! 500 $ECH burned`);
      
      return {
        success: true,
        phoneId,
        burned: 500,
        txHash: tx.hash
      };
      
    } catch (error) {
      console.error('Error minting phone:', error);
      return { success: false, error: error.message };
    }
  }

  async usePhone(phoneId, action) {
    try {
      const tx = await this.burnerPhone.usePhone(phoneId, action);
      await tx.wait();
      
      return { success: true, action, txHash: tx.hash };
      
    } catch (error) {
      console.error('Error using phone:', error);
      return { success: false, error: error.message };
    }
  }

  async getPhone(phoneId) {
    try {
      const phone = await this.burnerPhone.getPhone(phoneId);
      
      return {
        phoneId: phone.phoneId,
        owner: phone.owner,
        mintedAt: Number(phone.mintedAt),
        expiresAt: Number(phone.expiresAt),
        active: phone.active,
        messagesCount: Number(phone.messagesCount),
        transactionsCount: Number(phone.transactionsCount)
      };
    } catch (error) {
      return null;
    }
  }

  async getStats() {
    try {
      const stats = await this.burnerPhone.getStats();
      
      return {
        totalMinted: Number(stats.totalMinted),
        totalBurned: Number(stats.totalBurned)
      };
    } catch (error) {
      return { totalMinted: 0, totalBurned: 0 };
    }
  }
}

module.exports = BurnerPhoneIntegration;
