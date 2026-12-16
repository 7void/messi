// Optional companion to the portable edition. No dependencies or network access.
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const root = fileURLToPath(new URL('.',import.meta.url))
const directory = join(root,'public','videos')
const edition = join(root,'The Little Boy from Rosario.html')
const files = readdirSync(directory, {withFileTypes:true})
  .filter(item => item.isFile() && /^[a-z0-9-]+\.(mp4|webm)$/.test(item.name) && statSync(join(directory,item.name)).size)
  .map(item=>item.name)
const source = readFileSync(edition,'utf8')
const manifest = /<script id="local-films" type="application\/json">\[[^<]*\]<\/script>/
if (!manifest.test(source)) throw Error('Place the current The Little Boy from Rosario.html next to refresh-videos.mjs.')
writeFileSync(edition,source.replace(manifest,'<script id="local-films" type="application/json">'+JSON.stringify(files)+'</script>'))
console.log('Indexed '+files.length+' local video files. Keep public/videos beside the portable page.')
