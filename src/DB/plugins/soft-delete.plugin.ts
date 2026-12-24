import { Schema, type Types } from 'mongoose';

export type DeletedVia = 'direct' | 'cascade';

export interface ISoftDelete {
  deletedAt?: Date;
  deletedBy?: Types.ObjectId;
  deletedVia?: DeletedVia;
}

const scopedOperations = ['find', 'findOne', 'findOneAndUpdate', 'updateOne', 'updateMany', 'countDocuments'] as const;

export const softDeletePlugin = (schema: Schema) => {
  schema.add({
    deletedAt: { type: Date },
    deletedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    deletedVia: { type: String, enum: ['direct', 'cascade'] },
  });

  schema.index({ deletedAt: 1 });

  schema.pre([...scopedOperations], function () {
    const { paranoid = true } = this.getOptions() as { paranoid?: boolean };
    if (paranoid) this.setQuery({ ...this.getQuery(), deletedAt: { $exists: false } });
  });
};
