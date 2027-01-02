import * as postsStore from "../repositories/posts.store.js";
import * as commentsStore from "../repositories/comments.store.js";
import AppError from "../utils/AppError.js";

function assertPostExists(postId) {
  const post = postsStore.findById(postId);
  if (!post) {
    throw new AppError("Post not found", 404, "NOT_FOUND");
  }
}

export function listComments(postId) {
  assertPostExists(postId);
  return commentsStore.findByPostId(postId);
}

export function createComment(postId, { body, parentId = null }) {
  assertPostExists(postId);
  if (parentId !== null) {
    const parentComment = commentsStore.findById(parentId);

    if (!parentComment || parentComment.postId !== postId) {
      throw new AppError(
        "parentId must refer to an existing comment on the same post",
        400,
        "BAD_REQUEST",
      );
    }


}
return commentsStore.create({postId,body,parentId})
}
