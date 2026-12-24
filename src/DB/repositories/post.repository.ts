import { SoftDeleteRepository } from './soft-delete.repository.js';
import { PostModel, type IPost } from '../models/post.model.js';

export class PostRepository extends SoftDeleteRepository<IPost> {
  constructor() {
    super(PostModel);
  }

  deleteById(id: string) {
    return this.model.deleteOne({ _id: id });
  }
}
