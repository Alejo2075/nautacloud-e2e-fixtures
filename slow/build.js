// Takes about 2.5 minutes, to tell a build that is counted by minutes from one that is only counted as one build.
const fs = require('fs')
const end = Date.now() + 150000
const tick = () => { if (Date.now() < end) return setTimeout(tick, 10000); fs.mkdirSync('dist', { recursive: true }); fs.writeFileSync('dist/index.html', '<h1>slow-fixture</h1>'); console.log('slow build done') }
console.log('slow build started'); tick()
