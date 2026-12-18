const fs = require('fs'); fs.mkdirSync('dist', { recursive: true }); fs.writeFileSync('dist/index.html', '<h1>evil fixture built</h1>'); console.log('evil fixture built')
