const fs = require('fs')
const v = process.env.FIXTURE_SECRET || 'unset'
// Prints the secret on purpose: the platform must mask it in the build log.
console.log('the secret is ' + v)
fs.mkdirSync('dist', { recursive: true })
fs.writeFileSync('dist/index.html', '<!doctype html><h1>secret-fixture</h1><p>length ' + v.length + '</p>')
