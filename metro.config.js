const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Autorise les fichiers .wasm (SQLite sur le web)
config.resolver.assetExts.push('wasm');

// En-têtes requis par SQLite sur le web
config.server.enhanceMiddleware = (middleware) => {
  return (req, res, next) => {
    res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    middleware(req, res, next);
  };
};

module.exports = config;