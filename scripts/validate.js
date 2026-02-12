/**
 * Validation Script - Validate extension structure and manifest
 * Usage: node scripts/validate.js
 */

import fs from 'fs';
import path from 'path';

const REQUIRED_FILES = [
  'manifest.json',
  'src/content/content.js',
  'src/content/floatingBox.js',
  'src/utils/storage.js',
  'src/background/background.js',
  'README.md'
];

const REQUIRED_ICONS = [
  'icons/icon-16.png',
  'icons/icon-48.png',
  'icons/icon-128.png'
];

/**
 * Validate manifest.json
 */
function validateManifest() {
  try {
    const manifestPath = path.join(process.cwd(), 'manifest.json');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

    // Check required fields
    const required = ['manifest_version', 'name', 'version', 'description'];
    for (const field of required) {
      if (!manifest[field]) {
        throw new Error(`Missing required field: ${field}`);
      }
    }

    // Validate manifest version
    if (manifest.manifest_version !== 3) {
      throw new Error('Must use Manifest V3');
    }

    console.log('✓ manifest.json is valid');
    return true;
  } catch (error) {
    console.error('✗ manifest.json validation failed:', error.message);
    return false;
  }
}

/**
 * Check required files exist
 */
function validateFiles() {
  const basePath = process.cwd();
  let allValid = true;

  for (const file of REQUIRED_FILES) {
    const filePath = path.join(basePath, file);
    if (fs.existsSync(filePath)) {
      console.log(`✓ ${file}`);
    } else {
      console.error(`✗ Missing: ${file}`);
      allValid = false;
    }
  }

  return allValid;
}

/**
 * Check required icons exist
 */
function validateIcons() {
  const basePath = process.cwd();
  let allValid = true;

  console.log('\nChecking icons...');
  for (const icon of REQUIRED_ICONS) {
    const iconPath = path.join(basePath, icon);
    if (fs.existsSync(iconPath)) {
      console.log(`✓ ${icon}`);
    } else {
      console.warn(`⚠ Missing: ${icon}`);
      allValid = false;
    }
  }

  if (!allValid) {
    console.log('\nTo generate placeholder icons, run:');
    console.log('  npm run generate-icons');
  }

  return allValid;
}

/**
 * Main validation
 */
function main() {
  console.log('Validating extension structure...\n');

  const manifestValid = validateManifest();
  console.log('\nChecking required files...');
  const filesValid = validateFiles();
  const iconsValid = validateIcons();

  console.log('\n' + '='.repeat(50));
  if (manifestValid && filesValid) {
    console.log('✓ Extension structure is valid!');
    if (!iconsValid) {
      console.log('⚠ Warning: Some icons are missing');
    }
    process.exit(0);
  } else {
    console.log('✗ Extension validation failed');
    process.exit(1);
  }
}

main();
