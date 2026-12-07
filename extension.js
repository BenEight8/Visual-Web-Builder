'use strict';
// Point d'entrée VWB : assemblage généré depuis src/ (voir tools/build.js).
const runtime = require('./dist/extension.bundle.js');
module.exports = { ...runtime, activate(context) { const result=runtime.activate(context); require('./src/extension/update-manager').register(require('vscode'),context); return result; } };
