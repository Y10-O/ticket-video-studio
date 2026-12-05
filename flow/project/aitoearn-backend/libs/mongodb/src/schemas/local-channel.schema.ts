import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'

@Schema({ collection: 'localChannelCredential' })
export class LocalChannelCredential {
  @Prop({ required: true }) userId: string
  @Prop({ required: true }) accountId: string
}

@Schema({ collection: 'localChannelLease' })
export class LocalChannelLease {
  @Prop({ type: String }) _id: string
  @Prop({ required: true }) job: string
}

export const LocalChannelCredentialSchema = SchemaFactory.createForClass(LocalChannelCredential)
export const LocalChannelLeaseSchema = SchemaFactory.createForClass(LocalChannelLease)
