import { Module } from '@nestjs/common'
import { ModelsConfigModule } from '../models-config'
import { DashscopeVideoModule } from './dashscope'
import { GrokVideoModule } from './grok'
import { OpenAIVideoModule } from './openai'
import { VideoTaskStatusScheduler } from './video-task-status.scheduler'
import { VideoController } from './video.controller'
import { VideoService } from './video.service'
import { VolcengineVideoModule } from './volcengine'

@Module({
  imports: [
    ModelsConfigModule,
    VolcengineVideoModule,
    OpenAIVideoModule,
    GrokVideoModule,
    DashscopeVideoModule,
  ],
  controllers: [VideoController],
  providers: [VideoService, VideoTaskStatusScheduler],
  exports: [VideoService, VolcengineVideoModule, OpenAIVideoModule, GrokVideoModule, DashscopeVideoModule],
})
export class VideoModule {}
