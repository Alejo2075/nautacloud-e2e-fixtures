const fs = require('fs')
fs.mkdirSync('dist', { recursive: true })
fs.writeFileSync('dist/index.html', '<!doctype html><title>fixture ok</title><h1>built-by-nautacloud</h1>')
console.log('built ok')
