module.exports = {
  apps: [
    {
      name: 'tasmac-next',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3000', // Allocate 4 GB memory
      instances: '1',
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '4G',
      env: {
        NODE_ENV: 'production',
        NODE_OPTIONS: '--max-old-space-size=4096', // Set memory allocation here
      },
    },
  ],
};
