module.exports = {
  apps: [{
    name: 'quest-terminal',
    script: 'npm',
    args: 'start',
    cwd: '/home/greenbanaanas/greenbanaanas/quest-terminal',
    env: {
      PORT: 3001,
      NODE_ENV: 'production'
    }
  }]
}
