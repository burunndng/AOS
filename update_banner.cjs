const fs = require('fs');
const path = '/home/trip/.npm-global/lib/node_modules/@google/gemini-cli/dist/src/ui/components/AsciiArt.js';

const ascii = `
  ____  _   _ _   _ ____    _    __  __ _____ _        _    
 / ___|| | | | | | |  _ \\  / \\  |  \\/  | ____| |      / \\   
 \\___ \\| |_| | | | | |_) |/ _ \\ | |\\/| |  _| | |     / _ \\  
  ___) |  _  | |_| |  __// ___ \\| |  | | |___| |___ / ___ \\ 
 |____/|_| |_|\\___/|_|  /_/   \\_\\_|  |_|_____|_____/_/   \\_\\
`;

const content = `/**
 * @license
 * Copyright 2025 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
export const shortAsciiLogo = \`${ascii.replace(/\\/g, '\\\\')}\`;
export const longAsciiLogo = shortAsciiLogo;
export const tinyAsciiLogo = shortAsciiLogo;
`;

fs.writeFileSync(path, content, 'utf8');
console.log('File successfully updated.');
