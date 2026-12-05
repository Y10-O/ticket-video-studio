import { Body, Controller, Get, Param, Post, Put } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { GetToken, TokenInfo } from '@yikart/aitoearn-auth'
import { ApiDoc } from '@yikart/common'
import { LiveProfileDto, LiveStartDto, PresenterInputDto, PresenterVo } from './live.dto'
import { LiveService } from './live.service'
import { LiveDashboardVo, LiveSessionVo } from './live.vo'

@ApiTags('Channels/Live')
@Controller({ path: '/channels/live', version: '2' })
export class LiveController {
  constructor(private readonly live: LiveService) {}

  @Get('presenter')
  @ApiDoc({ summary: '主播模型和默认音色', response: PresenterVo })
  async presenter(@GetToken() token: TokenInfo) {
    return PresenterVo.create(await this.live.presenter(token.id))
  }

  @Put('presenter')
  @ApiDoc({ summary: '保存主播模型和默认音色', body: PresenterInputDto.schema, response: PresenterVo })
  async savePresenter(@GetToken() token: TokenInfo, @Body() body: PresenterInputDto) {
    return PresenterVo.create(await this.live.savePresenter(token.id, body))
  }

  @Get()
  @ApiDoc({ summary: '直播账号与最近场次', response: LiveDashboardVo })
  async dashboard(@GetToken() token: TokenInfo) {
    return LiveDashboardVo.create(await this.live.dashboard(token.id))
  }

  @Put(':accountId/profile')
  @ApiDoc({ summary: '保存主播配置', body: LiveProfileDto.schema, response: LiveProfileDto })
  async profile(@GetToken() token: TokenInfo, @Param('accountId') accountId: string, @Body() body: LiveProfileDto) {
    return LiveProfileDto.create(await this.live.profile(token.id, accountId, body))
  }

  @Post(':accountId/sessions')
  @ApiDoc({ summary: '启动指定账号的一场直播或排练', body: LiveStartDto.schema, response: LiveSessionVo })
  async start(@GetToken() token: TokenInfo, @Param('accountId') accountId: string, @Body() body: LiveStartDto) {
    return LiveSessionVo.create(await this.live.start(token.id, accountId, body))
  }

  @Post(':accountId/sessions/:id/stop')
  @ApiDoc({ summary: '停止指定场次', response: LiveSessionVo })
  async stop(@GetToken() token: TokenInfo, @Param('accountId') accountId: string, @Param('id') id: string) {
    return LiveSessionVo.create(await this.live.stop(token.id, accountId, id))
  }

  @Post(':accountId/sessions/:id/confirm-ended')
  @ApiDoc({ summary: '记录人工核实的平台关播结果', response: LiveSessionVo })
  async confirm(@GetToken() token: TokenInfo, @Param('accountId') accountId: string, @Param('id') id: string) {
    return LiveSessionVo.create(await this.live.confirm(token.id, accountId, id))
  }
}
