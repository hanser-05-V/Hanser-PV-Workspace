const fs = require('node:fs')
const path = require('node:path')
const suffix = process.platform === 'win32' ? '.exe' : ''
const local = path.resolve(__dirname, '../../../../它像一颗_PV/tools', 'ffmpeg' + suffix)
const FF = process.env.FFMPEG || (fs.existsSync(local) ? local : 'ffmpeg' + suffix)
const probe = process.env.FFPROBE || path.join(path.dirname(FF), 'ffprobe' + suffix)
module.exports = {FF, probe}
