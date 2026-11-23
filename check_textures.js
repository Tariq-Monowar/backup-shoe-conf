const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'public', 'textures');
const files = fs.readdirSync(dir);
console.log('Textures:', files);
