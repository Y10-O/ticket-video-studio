import { Injectable } from '@nestjs/common'
import { execFile, spawn } from 'node:child_process'
import { createHmac, randomBytes } from 'node:crypto'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { hostname } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { promisify } from 'node:util'
import { z } from 'zod'
import type { LiveRecord, Presenter } from './live.repository'

const statusSchema = z.object({
  state: z.enum(['ready', 'stopped', 'failed', 'verify', 'unknown']),
  port: z.number().int().min(1).max(65535).optional(), detail: z.string().max(200),
  at: z.number(),
})
const run = promisify(execFile)

@Injectable()
export class LiveExecutorService {
  readonly machine = hostname()
  private readonly studio = this.locate()
  private readonly python = this.studio && this.interpreter(this.studio)
  get available() { return !!this.python }

  private locate() {
    if (process.platform !== 'win32') return
    for (let dir = resolve('.'); ; dir = dirname(dir)) {
      const studio = join(dir, 'project', 'virtual-host')
      if (existsSync(join(studio, 'studio', 'matrix_room.py'))) return studio
      if (dirname(dir) === dir) return
    }
  }

  private interpreter(studio: string) {
    const path = join(studio, 'runtime', 'python')
    if (existsSync(path)) {
      for (const dir of readdirSync(path).filter(name => /^cpython-3\.11\.\d+-windows/.test(name))) {
        const exe = join(path, dir, 'python.exe')
        if (existsSync(exe)) return exe
      }
    }
    const exe = join(studio, '.venv', 'Scripts', 'python.exe')
    return existsSync(exe) ? exe : undefined
  }

  streamAccounts(): Set<string> {
    if (!this.studio) return new Set()
    try {
      const entries = z.record(z.string(), z.object({ port: z.number().int().min(1).max(65535) }).strict())
        .parse(JSON.parse(readFileSync(join(this.studio, 'runtime', 'live', 'obs.json'), 'utf8').replace(/^\uFEFF/, '')))
      const ports = Object.values(entries).map(entry => entry.port)
      return new Set(Object.keys(entries).filter(key => ports.filter(p => p === entries[key].port).length === 1))
    }
    catch { return new Set() }
  }

  private folder(id: string) { return join(this.studio!, 'runtime', 'live', id) }

  async protectKey(apiKey: string, scope: string): Promise<string> {
    if (!this.python || !this.studio) throw new Error('Studio unavailable')
    const child = spawn(this.python, ['-B', '-m', 'studio.windows_secret'], {
      cwd: this.studio, windowsHide: true, stdio: ['pipe', 'pipe', 'ignore'],
    })
    return new Promise((ok, fail) => {
      let sealed = ''
      const rejected = () => fail(new Error('Credential storage unavailable'))
      child.stdout.setEncoding('ascii').on('data', chunk => { sealed += chunk })
      child.on('error', rejected)
      child.stdin.on('error', rejected)
      child.on('close', code => {
        if (code === 0 && /^[A-Za-z0-9+/]+=*$/.test(sealed)) ok(sealed)
        else rejected()
      })
      child.stdin.end(JSON.stringify({ apiKey, scope }))
    })
  }

  async launch(room: LiveRecord, presenter?: Presenter | null) {
    if (!this.python || !this.studio) throw new Error('Studio unavailable')
    const dir = this.folder(room._id)
    await mkdir(dir, { recursive: true })
    const identity = await run('whoami.exe', ['/user', '/fo', 'csv', '/nh'], { windowsHide: true })
    const sid = identity.stdout.match(/"(S-1-[0-9-]+)"\s*$/i)?.[1]
    if (!sid) throw new Error('Unable to identify studio operator')
    await run('icacls.exe', [dir, '/inheritance:r', '/grant:r', `*${sid}:(OI)(CI)F`, '*S-1-5-18:(OI)(CI)F'], { windowsHide: true })
    const setup = { session: room._id, account: room.accountId, mode: room.mode, ...room.profile,
      voice: room.profile.voice ?? presenter?.defaultVoice ?? null, obaPort: room.profile.obaPort ?? null,
      key: randomBytes(32).toString('hex') }
    await writeFile(join(dir, 'setup.json'), JSON.stringify(setup), { flag: 'wx', mode: 0o600 })
    await this.spawnWorker(room._id, false, presenter)
  }

  async recover(id: string) {
    const dir = this.folder(id)
    await this.stop(id)
    if (!existsSync(join(dir, 'setup.json'))) return false
    await this.spawnWorker(id, true)
    return true
  }

  private async spawnWorker(id: string, recover: boolean, presenter?: Presenter | null) {
    if (!this.python || !this.studio) throw new Error('Studio unavailable')
    const env: NodeJS.ProcessEnv = {}
    for (const key of ['SystemRoot', 'WINDIR', 'PATH', 'TEMP', 'TMP', 'USERPROFILE', 'APPDATA', 'LOCALAPPDATA', 'PROGRAMFILES', 'PROGRAMFILES(X86)', 'COMSPEC', 'SYSTEMDRIVE']) {
      if (process.env[key]) env[key] = process.env[key]
    }
    env['PYTHONUTF8'] = '1'
    env['PYTHONNOUSERSITE'] = '1'
    env['PYTHONPATH'] = join(this.studio, '.venv', 'Lib', 'site-packages')
    env['AITO_LIVE_CHAT'] = JSON.stringify(presenter ? {
      base_url: presenter.endpoint, model: presenter.model, protectedKey: presenter.protectedKey,
      scope: presenter._id + '|' + new URL(presenter.endpoint).origin,
    } : {})
    const args = ['-B', '-m', 'studio.matrix_room', id]
    if (recover) args.push('--recover')
    const child = spawn(this.python, args, {
      cwd: this.studio, env, windowsHide: true, detached: true, stdio: 'ignore',
    })
    await new Promise<void>((ok, fail) => { child.once('spawn', ok); child.once('error', fail) })
    child.unref()
  }

  async status(id: string) {
    if (!this.studio) return
    try { return statusSchema.parse(JSON.parse(await readFile(join(this.folder(id), 'report.json'), 'utf8'))) }
    catch { return undefined }
  }

  async links(id: string, port: number) {
    try {
      const { key } = JSON.parse(await readFile(join(this.folder(id), 'setup.json'), 'utf8'))
      if (!/^[a-f0-9]{64}$/.test(key)) return {}
      const url = (role: string) => `http://127.0.0.1:${port}/enter/${createHmac('sha256', key).update(role).digest('hex')}/${role}`
      return { preview: url('preview'), desk: url('desk'), output: url('output') }
    }
    catch { return {} }
  }

  async stop(id: string) {
    if (!this.studio) return
    await mkdir(this.folder(id), { recursive: true })
    await writeFile(join(this.folder(id), 'stop'), '')
  }
}
