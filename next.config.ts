import type { NextConfig } from 'next'

const config: NextConfig = {
  async rewrites() {
    return [{ source: '/:username.png', destination: '/api/card/:username' }]
  },
}

export default config
