/**
 * Icon Generator - Create extension icons from SVG template
 * Usage: node scripts/generate-icons.js
 */

import fs from 'fs';
import path from 'path';

// Simple base64 encoded PNG icons for development
// These are 1x1 pixel placeholder images - replace with actual icons for production

const ICON_BASE64 = {
  '16': 'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAiklEQVR4nGNkYPhPAEww/mdiYPhPxMBkxPifkYnhPzMjw39mZob/TC7M/5lZ/jOysDCy/Gdk+c/C/J+FmYWZ5T8LMwsLy38WZhZmFv8sLPxYWP6zsDCz/GdhYWFm+c/Cwv+fif8/Mwv/f2YW/v/MWvz/mVn48zMxsrAw/2dkYWb5z8LMws/iz6K/kiDLf0ZGhv9MTCz8jExM/8koqGMBhoEEAHNY5vUj2nE6AAAAAElFTkSuQmCC',
  '48': 'iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAA+ElEQVRoge3CMQoCQRCG4a/wrggqaayCjYEgmIkG4glM9ATewCsY6QkM9AY6ewO9gZeQsLhCuFvcWdzZeXx4788w/PPN0EMPPZTU6oJqEpMHF6S1QkQQEQRAUBAR/CTXcMFBOANWcMWlZBDEqGQQRKhkEESoZBBEqGQQRKhkUCCoZBBEqGQQRKhkUACoZBBEqGQQRKhkEASoZBBEqGQQRKhkEASoZBBEqGQQRKhkEASoZBBEqGQQRKhkEESoZPc4xEdxW3KIj+K25BAfxW3JIT6K25JDfBS3JYf4KG5LDvFR3JYc4qO4LTnER3FbcojPvA9K/LvvHwOXsCVbsoUt2ZIt2cKWbMkWtmRLtmRLtmTLH+VbcoVqEpMHF6S1QkQQEQRAUBAR/CTXcMFBOANWcMWlZBDEqGQQRKhkEESoZBBEqGQQRKhkEESoRAQRKhkEESoZBBEqGQQRKsn3UCAigIAJ8pWFKH3oANUAAAAASUVORK5CYII=',
  '128': 'iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADTAdyyAAAAdklEQVR4nO3OMQqAMBCG4fyLtsEiWFjZWCjiNRzEzlJBsbESb2FjZyFuoOAKFv4Qjyccd9/BfXDf3cPMAAAAAAAAAAAAAAAAAAAAAAAAAAAA/B+Uw+HweDweq/V6PTbfuVyOJ5fLZXzf93ie53ne9z3P8zzv+57neZ7neZ7neZ7neZ73fd/3fd/3fdX3fd/3fd/3fd/3fd/n5fN5XjzPi/P5XDzPi5+fn/Pn83me/n6/x+v1igmCgIiICIiAiIiIiIiIiIiIiIiIiIiI/IX39bY3hSH4bDQAAAAASUVORK5CYII='
};

const ICON_DIR = path.join(process.cwd(), 'icons');

/**
 * Convert base64 to PNG file
 */
function createIconFromBase64(size, base64Str) {
  const buffer = Buffer.from(base64Str, 'base64');
  const filePath = path.join(ICON_DIR, `icon-${size}.png`);
  
  fs.writeFileSync(filePath, buffer);
  console.log(`✓ Created icon-${size}.png`);
}

/**
 * Main function
 */
function main() {
  try {
    // Ensure icons directory exists
    if (!fs.existsSync(ICON_DIR)) {
      fs.mkdirSync(ICON_DIR, { recursive: true });
    }

    console.log('Generating extension icons...\n');

    // Create icons from base64 data
    Object.entries(ICON_BASE64).forEach(([size, base64]) => {
      createIconFromBase64(size, base64);
    });

    console.log('\n✓ Icons generated successfully!');
    console.log('\nNote: These are placeholder icons for development.');
    console.log('For production, replace with actual icon files:');
    console.log('- Design icons in your favorite tool (Figma, Illustrator, etc.)');
    console.log('- Export as PNG at 16x16px, 48x48px, and 128x128px');
    console.log('- Place in the icons/ directory');
  } catch (error) {
    console.error('Error generating icons:', error.message);
    process.exit(1);
  }
}

main();
