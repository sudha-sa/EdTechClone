const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');
const path = require('path');

const projectRoot = __dirname;

const config = getDefaultConfig(projectRoot);

// Ensure top-level node_modules are always searched first
// This fixes the "Cannot find module 'babel-preset-expo'" error
// that occurs when Expo's nested metro-config tries to resolve
// babel presets from the wrong node_modules scope.
config.resolver = config.resolver ?? {};
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
];

module.exports = withNativeWind(config, { input: './global.css' });
