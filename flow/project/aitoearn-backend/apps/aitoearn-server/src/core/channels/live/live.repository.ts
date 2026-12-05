import { Injectable, OnModuleInit } from '@nestjs/common'
import { InjectConnection } from '@nestjs/mongoose'
import { AccountType, AppException, ResponseCode } from '@yikart/common'
import { Account } from '@yikart/mongodb'
import { Connection, Schema } from 'mongoose'
import { randomUUID } from 'node:crypto'
import { LiveCatalog, LiveMode, LivePhase, LiveProfileDto, LiveStartDto } from './live.dto'

interface Profile extends LiveProfileDto { userId: string, accountId: string }
export interface LiveRecord {
  _id: string
  userId: string
  accountId: string
  requestId: string
  nickname: string
  profile: LiveProfileDto
  machine: string
  mode: LiveMode
  phase: LivePhase
  active: boolean
  platformEnded: boolean
  detail: string
  createdAt: Date
  updatedAt: Date
}
export interface Presenter {
  _id: string
  endpoint: string
  model: string
  defaultVoice: string
  protectedKey: string
  version: number
}
const presenters = new Schema<Presenter>({
  _id: String, endpoint: String, model: String, defaultVoice: String, protectedKey: String, version: Number,
}, { collection: 'livePresenter' })
const profileFields = { hostName: { type: String, required: true }, catalog: { type: String, required: true }, voice: String, obaPort: Number }
const profiles = new Schema<Profile>({ ...profileFields, userId: String, accountId: String }, { collection: 'liveProfile' })
profiles.index({ userId: 1, accountId: 1 }, { unique: true })
profiles.index({ obaPort: 1 }, { unique: true, partialFilterExpression: { obaPort: { $type: 'number' } } })
const sessions = new Schema<LiveRecord>({
  _id: String, userId: String, accountId: String, requestId: String, nickname: String,
  profile: profileFields, machine: String, mode: String, phase: String, active: Boolean,
  platformEnded: Boolean, detail: String,
}, { collection: 'liveSession', timestamps: true })
sessions.index({ userId: 1, accountId: 1, requestId: 1 }, { unique: true })
sessions.index({ userId: 1, accountId: 1 }, { unique: true, partialFilterExpression: { active: true } })
sessions.index({ machine: 1, active: 1 })
sessions.index({ machine: 1, 'profile.obaPort': 1 }, { unique: true, partialFilterExpression: { active: true, 'profile.obaPort': { $type: 'number' } } })
sessions.index({ userId: 1, createdAt: -1 })

@Injectable()
export class LiveRepository implements OnModuleInit {
  constructor(@InjectConnection() private readonly db: Connection) {}
  private get rooms() { return this.db.model<LiveRecord>('LiveSession', sessions) }
  private get profiles() { return this.db.model<Profile>('LiveProfile', profiles) }
  private get presenters() { return this.db.model<Presenter>('LivePresenter', presenters) }

  getByPresenterOwner(userId: string) {
    return this.presenters.findById(userId).lean().exec()
  }

  async updateByPresenterOwner(presenter: Presenter, previous: number) {
    const { _id, ...fields } = presenter
    if (previous === 0) {
      try { await this.presenters.create(presenter); return true }
      catch (error) { if ((error as { code?: number }).code === 11000) return false; throw error }
    }
    return (await this.presenters.updateOne({ _id, version: previous }, { $set: fields })).matchedCount === 1
  }

  async onModuleInit() {
    await Promise.all([this.rooms.createIndexes(), this.profiles.createIndexes()])
  }

  async listByUser(userId: string) {
    const [accounts, profiles, active, history] = await Promise.all([
      this.db.model<Account>(Account.name).find({ userId, type: AccountType.Douyin }, { _id: 1, nickname: 1 }).lean(),
      this.profiles.find({ userId }).lean(),
      this.rooms.find({ userId, active: true }).sort({ createdAt: -1 }).lean(),
      this.rooms.find({ userId, active: false }).sort({ createdAt: -1 }).limit(40).lean(),
    ])
    return { accounts, profiles, sessions: [...active, ...history] }
  }

  async updateByAccount(userId: string, accountId: string, profile: LiveProfileDto) {
    try {
      await this.profiles.updateOne({ userId, accountId }, { $set: profile }, { upsert: true })
    }
    catch (error) {
      if ((error as { code?: number }).code === 11000)
        throw new AppException(ResponseCode.ValidationFailed, 'Comment source is already assigned')
      throw error
    }
  }

  async findRequest(userId: string, accountId: string, input: LiveStartDto) {
    const identity = { userId, accountId, requestId: input.requestId }
    const existing = await this.rooms.findOne(identity).lean()
    if (existing && existing.mode !== input.mode) throw new AppException(ResponseCode.ValidationFailed)
    return existing
  }

  async create(userId: string, accountId: string, input: LiveStartDto, machine: string) {
    const existing = await this.findRequest(userId, accountId, input)
    if (existing) return existing
    const identity = { userId, accountId, requestId: input.requestId }
    const id = randomUUID()
    try {
      return await this.db.transaction(async (tx) => {
        const accounts = this.db.model<Account>(Account.name)
        const account = await accounts.findOneAndUpdate({ _id: accountId, userId, type: AccountType.Douyin,
          liveSessionId: null }, { $set: { liveSessionId: id } }, { session: tx }).lean()
        if (!account) throw new AppException(ResponseCode.ValidationFailed, 'Account unavailable or already in a session')
        const profile = await this.profiles.findOne({ userId, accountId }).session(tx).lean()
        if (profile?.catalog === LiveCatalog.Workroom && input.mode !== LiveMode.Rehearsal)
          throw new AppException(ResponseCode.ValidationFailed, 'Workroom sessions only support rehearsal')
        const room = new (this.rooms)({ ...identity, _id: id, machine, mode: input.mode,
          profile: { catalog: profile?.catalog ?? LiveCatalog.Products, hostName: profile?.hostName ?? account.nickname,
            voice: profile?.voice ?? null, obaPort: profile?.obaPort ?? null },
          nickname: account.nickname, phase: LivePhase.Queued, active: true, platformEnded: false, detail: '' })
        return (await room.save({ session: tx })).toObject()
      })
    }
    catch (error) {
      const duplicate = await this.rooms.findOne(identity).lean()
      if (duplicate && duplicate.mode === input.mode) return duplicate
      throw error
    }
  }

  async getByOwner(userId: string, accountId: string, id: string) {
    const session = await this.rooms.findOne({ _id: id, userId, accountId }).lean()
    if (!session) throw new AppException(ResponseCode.AccountNotFound)
    return session
  }

  listByMachine(machine: string) { return this.rooms.find({ machine, active: true }).lean().exec() }

  async updateByPhase(room: LiveRecord, phase: LivePhase, detail = '', platformEnded = false) {
    const active = phase !== LivePhase.Ended && phase !== LivePhase.Failed
    const filter = { _id: room._id, phase: room.phase, active: true }
    const values = { phase, active, detail, platformEnded }
    if (active) return !!await this.rooms.findOneAndUpdate(filter, values).lean()
    return this.db.transaction(async (tx) => {
      const updated = await this.rooms.findOneAndUpdate(filter, values, { session: tx }).lean()
      if (updated) await this.db.model<Account>(Account.name).updateOne({ _id: room.accountId,
        userId: room.userId, liveSessionId: room._id }, { $unset: { liveSessionId: 1 } }, { session: tx })
      return !!updated
    })
  }
}
