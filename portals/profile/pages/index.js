import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import WalletWidget from '../components/WalletWidget';

export default function ProfileHome() {
  const router = useRouter();
  
  useEffect(() => {
    // Redirect naar eigen profile
    const addr = localStorage.getItem('ech_wallet');
    if (addr) {
      router.push(`/${addr}`);
    }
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
