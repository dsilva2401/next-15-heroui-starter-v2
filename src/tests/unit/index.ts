import Tester from '@/classes/Tester';
import fs from 'fs';
import path from 'path';

// List folders in the current directory
const folders = fs.readdirSync(__dirname).filter(entry => {
  if (fs.statSync(path.join(__dirname, entry)).isDirectory()) {
    return true;
  }
})

// Require all files in the current directory
const tester = new Tester({ name: 'Unit Tests' });
folders.forEach(folder => {
  const out = require(`./${folder}`);
  tester.addTester(out.default);
});

export default tester;