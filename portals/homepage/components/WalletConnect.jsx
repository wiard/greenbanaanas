import { useState, useEffect } from 'react';
import { ethers } from 'ethers';

export default function WalletConnect({ onConnect }) {
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState(null);
  const [resonance, setResonance] = useState(null);

  const ECH_TOKEN = "0x546Ea71Cd94872A7F28F6f7337d6fDDA9E979725";
  const ECHO_REGISTRY = "0x7b0E4E70cC9b3073319b6A97345ba1faa2f51C9E";
  const SEPOLIA_RPC = "https://eth-sepolia.g.alchemy.com/v2/Rh0mCSoZT6nCaUcHiWGhQ";

  const connectWallet = async () => {
    if (typeof window.ethereum === 'undefined') {
      alert('Please install MetaMask!');
      return;
    }

    try {
      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      });
      const account = accounts[0];
      setAccount(account);
      
      // Fetch balance & resonance
      await fetchBalances(account);
      
      if (onConnect) onConnect(account);
    } catch (error) {
      console.error('Wallet connect error:', error);
    }
  };

  const fetchBalances = async (address) => {
    try {
      const provider = new ethers.JsonRpcProvider(SEPOLIA_RPC);
      
      // Get $ECH balance
      const tokenAbi = ["function balanceOf(address) view returns (uint256)"];
      const token = new ethers.Contract(ECH_TOKEN, tokenAbi, provider);
      const bal = await token.balanceOf(address);
      setBalance(ethers.formatEther(bal));
      
      // Get resonance
      const registryAbi = ["function playerResonance(address) view returns (uint256)"];
      const registry = new ethers.Contract(ECHO_REGISTRY, registryAbi, provider);
      const res = await registry.playerResonance(address);
      setResonance(Number(res));
    } catch (error) {
      console.error('Fetch balances error:', error);
    }
  };

  useEffect(() => {
    if (account) {
      const interval = setInterval(() => fetchBalances(account), 10000);
      return () => clearInterval(interval);
    }
  }, [account]);

  if (!account) {
    return (
      <button
        onClick={connectWallet}
        className="px-6 py-3 bg-[#00ff41] text-black font-mono font-bold rounded-lg hover:bg-[#00ff41]/80 transition-all"
      >
        CONNECT WALLET
      </button>
    );
  }

  return (
    <div className="flex items-center gap-4 font-mono">
      <div className="text-right">
        <div className="text-[#00ff41] text-lg font-bold">
          💰 {parseFloat(balance).toLocaleString()} $ECH
        </div>
        <div className="text-[#00d4ff] text-sm">
          🎨 {resonance}/100 {resonance >= 100 ? '(ELITE!)' : ''}
        </div>
      </div>
      <div className="px-4 py-2 bg-[#00ff41]/10 border border-[#00ff41] rounded">
        {account.slice(0, 6)}...{account.slice(-4)}
      </div>
    </div>
  );
}
