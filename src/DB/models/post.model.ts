import { Schema, model, models, type Model, type Types } from 'mongoose';
import { softDeletePlugin, type ISoftDelete } from '../plugins/soft-delete.plugin.js';

export interface IPost extends ISoftDelete {
  content?: string;
  attachments: string[];
  assetFolderId: string;
  createdBy: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const postSchema = new Schema<IPost>(
  {
    content: { type: String, trim: true, maxlength: 5000 },
    attachments: { type: [String], default: [] },
    assetFolderId: { type: String, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

postSchema.index({ createdBy: 1, createdAt: -1 });

postSchema.pre('validate', function () {
  if (!this.content && !this.attachments.length) {
    throw new Error('Post must have content or at least one attachment');
  }
});

postSchema.plugin(softDeletePlugin);

export const PostModel = (models.Post as Model<IPost>) || model<IPost>('Post', postSchema);
