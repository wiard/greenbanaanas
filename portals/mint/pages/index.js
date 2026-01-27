import { useState, useEffect } from 'react';
import Head from 'next/head';

export default function MintPage() {
    const [wallet, setWallet] = useState('');
    const [hasMetaMask, setHasMetaMask] = useState(false);
    const [echoName, setEchoName] = useState('');
    const [status, setStatus] = useState('');
    const [minting, setMinting] = useState(false);
    const [mintedEcho, setMintedEcho] = useState(null);
    const [totalSupply, setTotalSupply] = useState(0);
    const [manualMode, setManualMode] = useState(false);

    useEffect(() => {
        setHasMetaMask(typeof window !== 'undefined' && typeof window.ethereum !== 'undefined');
        fetchSupply();
    }, []);

    async function fetchSupply() {
        try {
            const res = await fetch('/api/supply');
            const data = await res.json();
            if (data.totalSupply) setTotalSupply(data.totalSupply);
        } catch (err) {}
    }

    async function connectWallet() {
        if (!hasMetaMask) {
            setManualMode(true);
            return;
        }
        try {
            setStatus('🔄 Connecting...');
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            setWallet(accounts[0]);
            setStatus('✅ Connected!');
        } catch (err) {
            setStatus('❌ ' + err.message);
        }
    }

    function isValidAddress(addr) {
        return /^0x[a-fA-F0-9]{40}$/.test(addr);
    }

    async function mintEcho() {
        if (!wallet || !isValidAddress(wallet)) {
            setStatus('❌ Enter a valid Ethereum address!');
            return;
        }
        if (!echoName.trim()) {
            setStatus('❌ Enter a name for your ECHO!');
            return;
        }
        if (echoName.length > 20) {
            setStatus('❌ Name too long (max 20)');
            return;
        }

        try {
            setMinting(true);
            setStatus('🔄 Minting your ECHO on Sepolia...');
            
            const response = await fetch('/api/mint', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: echoName.trim(), toAddress: wallet })
            });
            
            const data = await response.json();
            
            if (data.success) {
                setMintedEcho({ id: data.tokenId, name: data.name, tx: data.txHash });
                setStatus('🎉 SUCCESS! Your ECHO is born!');
                setEchoName('');
                setTotalSupply(data.tokenId);
            } else {
                setStatus('❌ ' + (data.error || 'Mint failed'));
            }
        } catch (err) {
            setStatus('❌ ' + err.message);
        } finally {
            setMinting(false);
        }
    }

    return (
        <>
            <Head><title>🍌 Mint Your ECHO - Greenbanaanas</title></Head>
            
            <div style={styles.container}>
                <div style={styles.bgGrid}></div>
                
                <header style={styles.header}>
                    <div style={styles.logo}>🍌 GREENBANAANAS</div>
                    <div style={styles.nav}>
                        <a href="https://console.greenbanaanas.com" style={styles.navLink}>Console</a>
                        <a href="https://command.greenbanaanas.com" style={styles.navLink}>Terminal</a>
                    </div>
                </header>
                
                <main style={styles.main}>
                    <h1 style={styles.title}>MINT YOUR ECHO</h1>
                    <p style={styles.subtitle}>Create your autonomous AI entity on the blockchain</p>
                    
                    <div style={styles.stats}>
                        <div style={styles.stat}>
                            <span style={styles.statValue}>{totalSupply}</span>
                            <span style={styles.statLabel}>ECHOs Minted</span>
                        </div>
                        <div style={styles.stat}>
                            <span style={styles.statValue}>SEPOLIA</span>
                            <span style={styles.statLabel}>Network</span>
                        </div>
                        <div style={styles.stat}>
                            <span style={styles.statValue}>FREE</span>
                            <span style={styles.statLabel}>Gas Sponsored!</span>
                        </div>
                    </div>
                    
                    <div style={styles.card}>
                        {/* Step 1: Wallet */}
                        {!wallet ? (
                            <div style={styles.section}>
                                <h2 style={styles.sectionTitle}>Step 1: Enter Your Wallet</h2>
                                
                                {hasMetaMask && !manualMode ? (
                                    <>
                                        <button onClick={connectWallet} style={styles.connectBtn}>
                                            🦊 Connect MetaMask
                                        </button>
                                        <p style={styles.orText}>— or —</p>
                                        <button onClick={() => setManualMode(true)} style={styles.manualBtn}>
                                            ✍️ Enter Address Manually
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <input
                                            type="text"
                                            placeholder="0x... (your Ethereum address)"
                                            value={wallet}
                                            onChange={(e) => setWallet(e.target.value)}
                                            style={styles.input}
                                        />
                                        <button 
                                            onClick={() => {
                                                if (isValidAddress(wallet)) {
                                                    setStatus('✅ Address set!');
                                                } else {
                                                    setStatus('❌ Invalid address format');
                                                }
                                            }} 
                                            style={styles.setBtn}
                                            disabled={!wallet}
                                        >
                                            ✓ Set Address
                                        </button>
                                        {!hasMetaMask && (
                                            <p style={styles.hint}>
                                                No MetaMask? No problem!<br/>
                                                Just paste your Ethereum wallet address above.<br/>
                                                <a href="https://metamask.io" target="_blank" style={styles.link}>Get MetaMask →</a>
                                            </p>
                                        )}
                                    </>
                                )}
                            </div>
                        ) : (
                            <div style={styles.section}>
                                <h2 style={styles.sectionTitle}>✅ Wallet Set</h2>
                                <div style={styles.walletInfo}>
                                    <span style={styles.walletLabel}>Address:</span>
                                    <span style={styles.walletValue}>{wallet.slice(0, 10)}...{wallet.slice(-8)}</span>
                                </div>
                                <button onClick={() => { setWallet(''); setManualMode(false); }} style={styles.changeBtn}>
                                    Change
                                </button>
                            </div>
                        )}
                        
                        {/* Step 2: Name */}
                        {wallet && isValidAddress(wallet) && (
                            <div style={styles.section}>
                                <h2 style={styles.sectionTitle}>Step 2: Name Your ECHO</h2>
                                <input
                                    type="text"
                                    placeholder="Enter name (e.g., Shadow Runner)"
                                    value={echoName}
                                    onChange={(e) => setEchoName(e.target.value)}
                                    style={styles.input}
                                    maxLength={20}
                                    disabled={minting}
                                />
                                <div style={styles.charCount}>{echoName.length}/20</div>
                                
                                <button 
                                    onClick={mintEcho} 
                                    style={{...styles.mintBtn, opacity: minting ? 0.5 : 1}}
                                    disabled={minting || !echoName.trim()}
                                >
                                    {minting ? '⏳ MINTING...' : '🎨 MINT MY ECHO (FREE!)'}
                                </button>
                                <p style={styles.hint}>Gas is sponsored by Greenbanaanas!</p>
                            </div>
                        )}
                        
                        {/* Status */}
                        {status && (
                            <div style={{
                                ...styles.status,
                                borderColor: status.includes('✅') || status.includes('🎉') ? '#0f0' : 
                                            status.includes('❌') ? '#f00' : '#ff0'
                            }}>
                                {status}
                            </div>
                        )}
                        
                        {/* Success */}
                        {mintedEcho && (
                            <div style={styles.success}>
                                <h3 style={styles.successTitle}>🎉 {mintedEcho.name} is BORN!</h3>
                                <p>Token ID: #{mintedEcho.id}</p>
                                <div style={styles.successLinks}>
                                    <a href={`https://sepolia.etherscan.io/tx/${mintedEcho.tx}`}
                                       target="_blank" style={styles.successLink}>📜 View on Etherscan</a>
                                    <a href="https://console.greenbanaanas.com"
                                       target="_blank" style={styles.successLink}>🎮 See in Console</a>
                                    <a href="https://command.greenbanaanas.com"
                                       target="_blank" style={styles.successLink}>⌨️ Control in Terminal</a>
                                </div>
                                <p style={styles.successNote}>Your ECHO appears in the Console within seconds!</p>
                            </div>
                        )}
                    </div>
                    
                    <div style={styles.features}>
                        <div style={styles.feature}><span style={styles.featureIcon}>🤖</span><h3>Autonomous AI</h3><p>Evolves with transformer-based personality</p></div>
                        <div style={styles.feature}><span style={styles.featureIcon}>🔗</span><h3>True Ownership</h3><p>ERC721 NFT - trade on OpenSea</p></div>
                        <div style={styles.feature}><span style={styles.featureIcon}>⚡</span><h3>Instant Play</h3><p>Hybrid on/off chain for speed</p></div>
                    </div>
                </main>
                
                <div style={styles.scanlines}></div>
            </div>
        </>
    );
}

const styles = {
    container: { minHeight: '100vh', background: 'linear-gradient(135deg, #0a0a0a 0%, #0a1a0a 50%, #0a0a0a 100%)', color: '#0f0', fontFamily: '"Courier New", monospace', position: 'relative' },
    bgGrid: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundImage: 'radial-gradient(#0f02 1px, transparent 1px)', backgroundSize: '30px 30px', pointerEvents: 'none' },
    scanlines: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.1) 0px, rgba(0,0,0,0.1) 1px, transparent 1px, transparent 2px)', pointerEvents: 'none', zIndex: 1000 },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 40px', borderBottom: '1px solid #0f02' },
    logo: { fontSize: '24px', fontWeight: 'bold' },
    nav: { display: 'flex', gap: '20px' },
    navLink: { color: '#0f0', textDecoration: 'none', padding: '8px 16px', border: '1px solid #0f04', borderRadius: '4px' },
    main: { maxWidth: '600px', margin: '0 auto', padding: '40px 20px', textAlign: 'center' },
    title: { fontSize: '42px', margin: '0 0 10px 0', textShadow: '0 0 20px #0f0' },
    subtitle: { color: '#0f08', fontSize: '16px', margin: '0 0 30px 0' },
    stats: { display: 'flex', justifyContent: 'center', gap: '40px', marginBottom: '40px' },
    stat: { display: 'flex', flexDirection: 'column', alignItems: 'center' },
    statValue: { fontSize: '24px', fontWeight: 'bold' },
    statLabel: { fontSize: '12px', color: '#0f06' },
    card: { background: 'rgba(0, 20, 0, 0.8)', border: '2px solid #0f04', borderRadius: '16px', padding: '30px', marginBottom: '40px' },
    section: { marginBottom: '30px' },
    sectionTitle: { fontSize: '18px', marginBottom: '20px' },
    connectBtn: { background: 'linear-gradient(135deg, #1a3a1a 0%, #0a2a0a 100%)', border: '2px solid #0f0', color: '#0f0', padding: '15px 40px', fontSize: '18px', borderRadius: '8px', cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 0 20px #0f04', width: '100%' },
    orText: { margin: '15px 0', color: '#0f06' },
    manualBtn: { background: 'transparent', border: '1px solid #0f04', color: '#0f08', padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', fontFamily: 'inherit' },
    input: { width: '100%', padding: '15px', fontSize: '16px', background: '#050f05', border: '2px solid #0f04', borderRadius: '8px', color: '#0f0', fontFamily: 'inherit', textAlign: 'center', boxSizing: 'border-box', marginBottom: '10px' },
    setBtn: { background: '#0f03', border: '1px solid #0f0', color: '#0f0', padding: '10px 30px', borderRadius: '6px', cursor: 'pointer', fontFamily: 'inherit' },
    hint: { marginTop: '15px', fontSize: '12px', color: '#0f06', lineHeight: '1.6' },
    link: { color: '#0ff' },
    walletInfo: { background: '#050f05', padding: '15px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', marginBottom: '10px' },
    walletLabel: { color: '#0f08' },
    walletValue: { color: '#0f0', fontWeight: 'bold', fontFamily: 'monospace' },
    changeBtn: { background: 'transparent', border: '1px solid #0f04', color: '#0f06', padding: '5px 15px', borderRadius: '4px', cursor: 'pointer', fontFamily: 'inherit', fontSize: '12px' },
    charCount: { fontSize: '12px', color: '#0f06', textAlign: 'right', marginBottom: '10px' },
    mintBtn: { width: '100%', background: 'linear-gradient(135deg, #0f0 0%, #0a0 100%)', border: 'none', color: '#000', padding: '20px', fontSize: '22px', fontWeight: 'bold', borderRadius: '8px', cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 0 30px #0f06' },
    status: { padding: '15px', borderRadius: '8px', border: '2px solid', marginTop: '20px', fontSize: '14px' },
    success: { background: '#0f02', border: '2px solid #0f0', borderRadius: '8px', padding: '20px', marginTop: '20px' },
    successTitle: { margin: '0 0 10px 0', fontSize: '24px' },
    successLinks: { display: 'flex', flexDirection: 'column', gap: '10px', margin: '20px 0' },
    successLink: { display: 'block', padding: '12px 20px', background: '#050f05', borderRadius: '6px', color: '#0ff', textDecoration: 'none' },
    successNote: { fontSize: '12px', color: '#0f08' },
    features: { display: 'flex', gap: '15px', marginBottom: '40px' },
    feature: { flex: 1, padding: '15px', background: 'rgba(0,20,0,0.5)', borderRadius: '8px', border: '1px solid #0f02', fontSize: '12px' },
    featureIcon: { fontSize: '28px' }
};
