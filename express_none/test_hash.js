const crypto = require('crypto');

// Same hash function as Flask Misc/functions.py
const salt = Buffer.from('$#0x--.\'/\\98', 'utf8');
function hash(password) {
    const dk = crypto.pbkdf2Sync(Buffer.from('password', 'utf8'), salt, 100000, 32, 'sha256');
    return dk.toString('hex');
}

// Test hash function
console.log('🔐 Testing hash function compatibility:');
console.log('Hash of "test":', hash('test'));
console.log('Hash of "password":', hash('password'));
console.log('Hash of "admin":', hash('admin'));

// Test same as Flask
const testPassword = 'test';
const hashResult = hash(testPassword);
console.log(`\n✅ Password '${testPassword}' hashed to: ${hashResult}`);
console.log('🔍 This should match Flask hash function output');
