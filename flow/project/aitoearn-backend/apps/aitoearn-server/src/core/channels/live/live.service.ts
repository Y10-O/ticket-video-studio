import { Injectable, Logger, OnApplicationBootstrap, OnModuleDestroy } from '@nestjs/common'
import { AccountType, AppException, ResponseCode } from '@yikart/common'
import { AccountService } from '../accounts/account.service'
import { LiveCatalog, LiveMode, LivePhase, LiveProfileDto, LiveStartDto, PresenterInputDto } from './live.dto'
import { LiveExecutorService } from './live-executor.service'
import { LiveRecord, LiveRepository } from './live.repository'

@Injectable()
export class LiveService implements OnApplicationBootstrap, OnModuleDestroy {
  private timer?: ReturnType<typeof setInterval>
  private busy = false
  private readonly logger = new Logger(LiveService.name)

  constructor(private readonly repo: LiveRepository, private readonly accounts: AccountService, private readonly worker: LiveExecutorService) {}

  onApplicationBootstrap() {
    if (this.worker.available) {
      this.timer = setInterval(() => { void this.tick() }, 1500)
      this.timer.unref()
    }
  }
  onModuleDestroy() { clearInterval(this.timer) }

  private async tick() {
    if (this.busy) return
    this.busy = true
    try {
      for (const room of await this.repo.listByMachine(this.worker.machine)) {
        try { await this.reconcile(room) }
        catch { this.logger.warn(`Unable to reconcile session ${room._id}`) }
      }
    }
    catch { this.logger.warn('Live session store unavailable') }
    finally { this.busy = false }
  }

  async reconcile(room: LiveRecord) {
    if (room.phase === LivePhase.Verify) return
    if (room.phase === LivePhase.Queued) {
      if (!await this.repo.updateByPhase(room, LivePhase.Starting)) return
      try { await this.worker.launch(room, await this.repo.getByPresenterOwner(room.userId)) }
      catch { await this.repo.updateByPhase({ ...room, phase: LivePhase.Starting }, LivePhase.Failed, 'workerLaunch') }
      return
    }
    if (room.phase === LivePhase.Stopping) await this.worker.stop(room._id)
    const status = await this.worker.status(room._id)
    if (status?.state === 'stopped' || status?.state === 'verify' || status?.state === 'failed') {
      const next = status.state === 'verify' ? LivePhase.Verify : status.state === 'failed' ? LivePhase.Failed : LivePhase.Ended
      await this.repo.updateByPhase(room, next, status.detail)
      return
    }
    const stale = Date.now() - (status ? status.at * 1000 : new Date(room.updatedAt).getTime()) > 45000
    if (room.phase === LivePhase.Stopping && (status?.state === 'unknown' || stale)) {
      // Mark the stop intent before probing. A delayed launch observes the stop file.
      if (await this.worker.recover(room._id)) await this.repo.updateByPhase(room, LivePhase.Uncertain, 'checkingOutput')
      else await this.repo.updateByPhase(room, LivePhase.Ended)
      return
    }
    if ((status?.state === 'unknown' || stale) && room.phase !== LivePhase.Uncertain) {
      await this.repo.updateByPhase(room, LivePhase.Uncertain, status?.detail || 'heartbeat')
    }
    else if (!stale && status?.state === 'ready' && [LivePhase.Starting, LivePhase.Uncertain].includes(room.phase) && room.detail !== 'checkingOutput') {
      await this.repo.updateByPhase(room, LivePhase.Running)
    }
  }

  private async view(room: LiveRecord) {
    const status = room.active && room.machine === this.worker.machine ? await this.worker.status(room._id) : undefined
    const links = status?.state === 'ready' && status.port && Date.now() - status.at * 1000 < 45000
      ? await this.worker.links(room._id, status.port) : {}
    return { ...room, id: room._id, ...links }
  }

  async dashboard(userId: string) {
    const { accounts, profiles, sessions } = await this.repo.listByUser(userId)
    const streams = this.worker.streamAccounts()
    return { available: this.worker.available, accounts: accounts.map(a => ({
      id: a._id, nickname: a.nickname, stream: streams.has(a._id),
      profile: profiles.find(p => p.accountId === a._id) ?? { hostName: a.nickname, catalog: LiveCatalog.Products },
    })), sessions: await Promise.all(sessions.map(s => this.view(s))) }
  }

  async profile(userId: string, accountId: string, input: LiveProfileDto) {
    const account = await this.accounts.getOwnedAccount(userId, accountId)
    if (account.type !== AccountType.Douyin) throw new AppException(ResponseCode.ValidationFailed)
    await this.repo.updateByAccount(userId, accountId, input)
    return input
  }

  async presenter(userId: string) {
    const saved = await this.repo.getByPresenterOwner(userId)
    return { endpoint: saved?.endpoint ?? '', model: saved?.model ?? '', defaultVoice: saved?.defaultVoice ?? 'zh-CN-XiaoyiNeural',
      configured: Boolean(saved?.protectedKey), version: saved?.version ?? 0 }
  }

  async savePresenter(userId: string, input: PresenterInputDto) {
    const saved = await this.repo.getByPresenterOwner(userId)
    const origin = new URL(input.endpoint).origin
    if (!input.apiKey && (!saved?.protectedKey || origin !== new URL(saved.endpoint).origin))
      throw new AppException(ResponseCode.ValidationFailed, 'Enter a key for this provider')
    const protectedKey = input.apiKey ? await this.worker.protectKey(input.apiKey, userId + '|' + origin) : saved!.protectedKey
    const ok = await this.repo.updateByPresenterOwner({ _id: userId, endpoint: input.endpoint, model: input.model,
      defaultVoice: input.defaultVoice, protectedKey, version: input.version + 1 }, input.version)
    if (!ok) throw new AppException(ResponseCode.ValidationFailed, 'Presenter settings changed. Reload before saving.')
    return this.presenter(userId)
  }

  async start(userId: string, accountId: string, input: LiveStartDto) {
    if (!this.worker.available || (input.mode === LiveMode.Stream && !this.worker.streamAccounts().has(accountId))) {
      const existing = await this.repo.findRequest(userId, accountId, input)
      if (existing) return this.view(existing)
      throw new AppException(ResponseCode.ValidationFailed, 'Output unavailable')
    }
    return this.view(await this.repo.create(userId, accountId, input, this.worker.machine))
  }

  async stop(userId: string, accountId: string, id: string) {
    let room = await this.repo.getByOwner(userId, accountId, id)
    while (room.active && ![LivePhase.Verify, LivePhase.Stopping].includes(room.phase)) {
      const next = room.phase === LivePhase.Queued ? LivePhase.Ended : LivePhase.Stopping
      if (await this.repo.updateByPhase(room, next)) break
      room = await this.repo.getByOwner(userId, accountId, id)
    }
    return this.view(await this.repo.getByOwner(userId, accountId, id))
  }

  async confirm(userId: string, accountId: string, id: string) {
    const room = await this.repo.getByOwner(userId, accountId, id)
    if (room.phase === LivePhase.Verify) await this.repo.updateByPhase(room, LivePhase.Ended, 'operatorConfirmed', true)
    else if (!room.platformEnded) throw new AppException(ResponseCode.ValidationFailed)
    return this.view(await this.repo.getByOwner(userId, accountId, id))
  }
}
