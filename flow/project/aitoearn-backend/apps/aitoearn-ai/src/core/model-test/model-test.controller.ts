import { Body, Controller, Post } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiDoc } from '@yikart/common'
import { ModelTestDto } from './model-test.dto'
import { ModelTestService } from './model-test.service'
import { ModelTestVo } from './model-test.vo'

@ApiTags('ConfigEditor')
@Controller('ai/config')
export class ModelTestController {
  constructor(private readonly modelTest: ModelTestService) {}

  @ApiDoc({ summary: '使用当前填写的凭据测试模型', body: ModelTestDto.schema, response: ModelTestVo })
  @Post('test-model')
  async test(@Body() body: ModelTestDto): Promise<ModelTestVo> {
    return ModelTestVo.create(await this.modelTest.test(body))
  }
}
