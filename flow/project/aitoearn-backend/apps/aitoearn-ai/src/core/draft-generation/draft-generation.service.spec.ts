import { expect, it } from 'vitest'
import { config } from '../../config'
import { DraftGenerationService } from './draft-generation.service'

it('lists the direct provider catalog for video drafts', () => {
  const pricing = DraftGenerationService.prototype.getDraftGenerationPricing()
  expect(pricing.videoModels.map(model => model.name)).toEqual(config.ai.models.video.generation.map(model => model.name))
  expect(pricing.videoModels.length).toBeGreaterThan(0)
})
