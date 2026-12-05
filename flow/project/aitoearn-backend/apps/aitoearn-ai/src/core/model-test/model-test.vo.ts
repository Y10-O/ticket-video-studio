import { createZodDto } from '@yikart/common'
import { z } from 'zod'

export enum ModelTestOutcome {
  Completed = 'completed',
  Accepted = 'accepted',
  Credentials = 'credentials',
  Permission = 'permission',
  Quota = 'quota',
  Model = 'model',
  Address = 'address',
  Timeout = 'timeout',
  Network = 'network',
  Rejected = 'rejected',
}

export class ModelTestVo extends createZodDto(z.object({
  outcome: z.enum(ModelTestOutcome).describe('模型测试结果或失败原因'),
  taskId: z.string().optional().describe('上游已受理的视频任务编号'),
})) {}
