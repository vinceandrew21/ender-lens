const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
// The bundled 360 viewer (assets/viewer/psv.txt) ships as a file, not as app code.
config.resolver.assetExts.push("txt");

module.exports = config;
