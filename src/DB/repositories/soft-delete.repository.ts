import type {
  FilterQuery,
  HydratedDocument,
  ProjectionType,
  QueryOptions,
  UpdateQuery,
  UpdateWriteOpResult,
} from 'mongoose';
import { DBRepository } from './db.repository.js';
import type { DeletedVia } from '../plugins/soft-delete.plugin.js';

const unscoped = { paranoid: false } as QueryOptions;
const bypass = { paranoid: false } as never;
const deletedMarker = { deletedAt: { $exists: true } };

export abstract class SoftDeleteRepository<TDocument> extends DBRepository<TDocument> {
  softDelete({
    filter,
    deletedBy,
    via = 'direct',
  }: {
    filter: FilterQuery<TDocument>;
    deletedBy: unknown;
    via?: DeletedVia;
  }): Promise<UpdateWriteOpResult> {
    return this.model.updateMany(filter, {
      $set: { deletedAt: new Date(), deletedBy, deletedVia: via },
    } as UpdateQuery<TDocument>);
  }

  restore({ filter, via }: { filter: FilterQuery<TDocument>; via?: DeletedVia }): Promise<UpdateWriteOpResult> {
    const scoped = { ...(filter as object), ...deletedMarker, ...(via && { deletedVia: via }) } as FilterQuery<TDocument>;
    return this.model.updateMany(
      scoped,
      { $unset: { deletedAt: 1, deletedBy: 1, deletedVia: 1 } } as UpdateQuery<TDocument>,
      bypass,
    );
  }

  async findOneWithDeleted({
    filter,
    projection,
  }: {
    filter: FilterQuery<TDocument>;
    projection?: ProjectionType<TDocument>;
  }): Promise<HydratedDocument<TDocument> | null> {
    return (await this.model.findOne(filter, projection, unscoped)) as HydratedDocument<TDocument> | null;
  }

  async findDeleted({
    filter,
    options,
  }: {
    filter: FilterQuery<TDocument>;
    options?: QueryOptions<TDocument>;
  }): Promise<HydratedDocument<TDocument>[]> {
    const scoped = { ...(filter as object), ...deletedMarker } as FilterQuery<TDocument>;
    return (await this.model.find(scoped, undefined, { ...options, ...unscoped })) as HydratedDocument<TDocument>[];
  }

  countDeleted(filter: FilterQuery<TDocument> = {}): Promise<number> {
    const scoped = { ...(filter as object), ...deletedMarker } as FilterQuery<TDocument>;
    return this.model.countDocuments(scoped, bypass);
  }
}
