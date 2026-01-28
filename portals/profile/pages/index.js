import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import WalletWidget from '../components/WalletWidget';

export default function ProfileHome() {
  const router = useRouter();
  
  useEffect(() => {
    // Redirect naar eigen profile
    let addr = localStorage.getItem('ech_wallet');
    if (!addr) {
      // Maak nieuwe wallet aan als er geen is
      addr = '0x' + Math.random().toString(16).slice(2, 14) + Date.now().toString(16);
      localStorage.setItem('ech_wallet', addr);
    }
    router.push(`/${addr}`);
  }, []);

  return (
    <div style={styles.container}>
      <Head>
        <title>Profile | Greenbanaanas</title>
      </Head>
      <div style={styles.loading}>Loading your profile...</div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', background: '#0a0a0a', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  loading: { color: '#888' }
};
