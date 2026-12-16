import { existsSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import Experience from '../components/Experience'
export default function Page() {
  const folder = join(process.cwd(), 'public', 'videos')
  const files = (existsSync(folder) ? readdirSync(folder, { withFileTypes: true }) : [])
    .filter(
      (file) =>
        file.isFile() && /\.(mp4|webm)$/i.test(file.name) && statSync(join(folder, file.name)).size > 0,
    )
    .map((file) => file.name)
  return <Experience localFiles={files} />
}
