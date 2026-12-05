import type { Request } from 'express'
import { timingSafeEqual } from 'node:crypto'
import { Body, Controller, Get, Headers, HttpException, Inject, Injectable, Module, NotFoundException, Param, Post, Query, Req } from '@nestjs/common'
import { InjectConnection } from '@nestjs/mongoose'
import { ApiTags } from '@nestjs/swagger'
import { GetToken, Public, TokenInfo } from '@yikart/aitoearn-auth'
import { ApiDoc, createZodDto } from '@yikart/common'
import { Connection } from 'mongoose'
import { z } from 'zod'
import { localExecutorConfig } from '../../config'

const { LocalStore } = require('./store.cjs')
const { execute } = require('./execution.cjs')
const { listHistory } = require('./history.cjs')

class ReaderQuery extends createZodDto(z.object({
  platform: z.string().optional().describe('本地频道'),
  account: z.string().optional().describe('主账号编号'),
  space: z.string().optional().describe('账号空间编号'),
  job: z.string().optional().describe('本地任务编号'),
  state: z.enum(['submitted', 'unknown', 'failed']).optional().describe('本机视频任务状态'),
  page: z.coerce.number().int().min(1).max(1000000).default(1).describe('页码'),
  start: z.coerce.number().int().optional().describe('开始秒数'),
  end: z.coerce.number().int().optional().describe('结束秒数'),
  view: z.enum(['all', 'publish']).default('all').describe('任务类型'),
})) {}

@Injectable()
class LocalChannelRepository {
  private readonly store
  private ready?: Promise<void>

  constructor(@InjectConnection() connection: Connection) {
    const { key, token } = localExecutorConfig
    this.store = new LocalStore(connection.db, connection.getClient(), Buffer.from(key, 'base64'), token)
  }

  async run(kind: string, input: Record<string, unknown>, owner?: string) {
    this.ready ??= this.store.prepare().catch((error: Error) => { this.ready = undefined; throw error })
    await this.ready
    try {
      if (owner && kind === 'history')
        return await listHistory(this.store.db, owner, input)
      if (owner)
        return await this.store.read(owner, kind, input)
      return await execute(this.store, kind, input)
    }
    catch (error) {
      const failure = error as { status?: number, code?: number }
      const status = failure.code === 11000 ? 409 : failure.status || 500
      throw new HttpException('Local channel operation failed', status)
    }
  }
}

@ApiTags('Local channels')
@Controller('local-channels')
class LocalChannelController {
  constructor(@Inject(LocalChannelRepository) private readonly repository: LocalChannelRepository) {}

  @Get(':kind')
  @ApiDoc({ summary: '查询自己的本地频道账号和任务', query: ReaderQuery.schema })
  read(@GetToken() user: TokenInfo, @Param('kind') kind: string, @Query() query: ReaderQuery) {
    return this.repository.run(kind, { ...query }, user.id)
  }

  @Public()
  @Post('executor/:operation')
  @ApiDoc({ summary: '本机执行器回报任务状态' })
  command(@Param('operation') operation: string, @Body() body: Record<string, unknown>,
    @Headers('x-local-executor') token: string | undefined, @Req() request: Request) {
    const expected = Buffer.from(localExecutorConfig.token)
    const supplied = Buffer.from(token || '')
    if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(request.socket.remoteAddress || '')
      || request.headers.origin || supplied.length !== expected.length || !timingSafeEqual(supplied, expected))
      throw new NotFoundException()
    return this.repository.run(operation, body)
  }
}

@Module({ controllers: [LocalChannelController], providers: [LocalChannelRepository] })
export class LocalChannelModule {}
