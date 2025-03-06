import Tester from '@/classes/Tester';
import fs from 'fs';
import path from 'path';

// List folders in the current directory
const folders = fs.readdirSync(__dirname).filter(entry => {
  if (entry === 'index.ts') {
    return false;
  }
  return true;
})

// Require all files in the current directory
const tester = new Tester({ name: 'Modules' });
// folders.forEach(folder => {
//   const out = require(`./${folder}`);
//   tester.addTester(out.default);
// });

tester.addTest('Sample test', async () => {})

export default tester;