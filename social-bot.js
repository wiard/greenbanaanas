const { TwitterApi } = require('twitter-api-v2');

const twitterClient = new TwitterApi({
  appKey: '4ErQzzdI3xAiDvqzLF01sECyn',
  appSecret: 'XekwQ8R7haWTZTTHu0CJiPwT7VcoYpHTAHR3RTZbb7XSmKCVFc',
  accessToken: '2013280593648209920-SSRpZg8vEBwm5TLjIaPzIaxUhFZ6pO',
  accessSecret: 'UxjNcyTKfUwfR08tWPgtjTFYxPCIzBjDbVHDoKhfsGCCV',
});

async function main() {
  try {
    const tweet = await twitterClient.v2.tweet("🍌 First automated post from Greenbanaanas!\n\nThe world is being built.\n\n#blockchain #gaming #metaverse");
    console.log('✅ Posted!');
    console.log('🔗 https://x.com/greenbanaanas/status/' + tweet.data.id);
  } catch (err) {
    console.error('❌ Error:', err.message);
    if (err.data) console.error('Data:', JSON.stringify(err.data, null, 2));
  }
}

main();
