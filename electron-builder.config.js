module.exports = {
  appId: 'de.langconsulting.shopify-ai-editor',
  productName: 'Shopify AI Editor',
  copyright: 'Copyright © 2024 Lang Consulting GmbH',

  directories: {
    output: 'release',
  },

  mac: {
    category: 'public.app-category.developer-tools',
    icon: 'public/icon.icns',
    target: [
      { target: 'dmg', arch: ['x64', 'arm64'] },
    ],
  },

  dmg: {
    title: 'Shopify AI Editor',
    contents: [
      { x: 130, y: 220 },
      { x: 410, y: 220, type: 'link', path: '/Applications' },
    ],
  },

  files: [
    'dist/**/*',
    'dist-electron/**/*',
    'package.json',
  ],
};
