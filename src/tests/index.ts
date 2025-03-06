// Load dynamically all files in the current directory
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
const mainTester = new Tester({ name: 'Main Tester' });
folders.forEach(folder => {
  const out = require(`./${folder}`);
  mainTester.addTester(out.default);
});
mainTester.runTests();