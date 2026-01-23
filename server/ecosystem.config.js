module.exports = {
  apps: [{
    name: 'burnerphone',
    script: 'npm',
    args: 'start',
    cwd: '/home/greenbanaanas/greenbanaanas/burnerphone',
    env: {
      NODE_ENV: 'production',
      PORT: 3001
    }
  }]
}
