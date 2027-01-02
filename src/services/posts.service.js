import * as postsStore from "../repositories/posts.store.js";
import * as commentsStore from "../repositories/comments.store.js";
import AppError from "../utils/AppError.js";


export function listPosts({ sort = "new", limit = 20 } = {}) {
  const posts = postsStore.getAll({ sort, limit });
  return { posts, sort, limit };
}

export function getPostById(id) {
  const post = postsStore.findById(id);
  if (!post) {
    throw new AppError("Post not found", 404, "NOT_FOUND");
  }
  return post;
}

export function getTrendingPosts(limit = 10) {
  const posts = postsStore.getTrending(limit);
  return { posts, limit };
}

export function createPost({ title, body, tags = [] }) {
  return postsStore.create({ title, body, tags });
}

export function replacePost(id, { title, body, tags = [] }) {
  const post = postsStore.replace(id, { title, body, tags });
  if (!post) throw new AppError("Post not found", 404, "NOT_FOUND");
  return post;
}

export function patchPost(id, updates) {
  if (Object.keys(updates).length === 0)
    throw new AppError(
      "Provide at least one valid field to update",
      400,
      "BAD_REQUEST",
    );

  const post = postsStore.update(id, updates);
  if (!post) throw new AppError("Post not found", 404, "NOT_FOUND");
  return post;
}

export function deletePost(id) {
  const deleted = postsStore.remove(id);
  if (!deleted) throw new AppError("Post not found", 404, "NOT_FOUND");
  commentsStore.removeByPostId(id);
}
