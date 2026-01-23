const { generateNFT, carTemplates, characterTemplates } = require('./nft-generator');

async function batchMint() {
  console.log('🎨 Starting Hot Rod Superhero Batch Mint...\n');
  
  console.log('🏎️  Minting Cars...');
  const cars = Object.keys(carTemplates);
  for (const car of cars) {
    try {
      const nft = await generateNFT(car);
      console.log(`  ✅ ${nft.name} (${nft.token_id}) - ${nft.rarity} - ${nft.superpower}`);
    } catch (err) {
      console.error(`  ❌ Failed to mint ${car}:`, err.message);
    }
  }
  
  console.log('\n🦸 Minting Characters...');
  const characters = Object.keys(characterTemplates);
  for (const char of characters) {
    try {
      const nft = await generateNFT(char);
      console.log(`  ✅ ${nft.name} (${nft.token_id}) - ${nft.rarity} - ${nft.superpower}`);
    } catch (err) {
      console.error(`  ❌ Failed to mint ${char}:`, err.message);
    }
  }
  
  console.log('\n🎉 Batch mint complete!');
  console.log('Check your NFTs at: https://automotoverse.greenbanaanas.com');
  
  process.exit(0);
}

batchMint().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
