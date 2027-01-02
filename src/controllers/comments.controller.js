import * as commentsStore from "../repositories/comments.store.js";
import * as postsStore from "../repositories/posts.store.js";
import { matchedData } from "express-validator";

export function listComments(req, res) {
  const { postId } = matchedData(req, { locations: ["params"] });
  const post = postsStore.findById(postId);
  if (!post) {
    return res.status(404).json({
      error: {
        code: "NOT_FOUND",
        message: "Post not found",
      },
    });
  }

  const comments = commentsStore.findByPostId(postId);
  res
    .status(200)
    .json({ data: comments, meta: { postId, total: comments.length } });
}

export function createComment(req, res) {
  const { postId } = matchedData(req, { locations: ["params"] });

  const post = postsStore.findById(postId);
  if (!post) {
    return res.status(404).json({
      error: {
        code: "NOT_FOUND",
        message: "Post not found",
      },
    });
  }

  const { body, parentId = null } = matchedData(req, { locations: ["body"] });

  if (parentId !== null) {
   

    const parentComment = commentsStore.findById(parentId);

    if (!parentComment || parentComment.postId !== postId) {
      return res.status(400).json({
        error: {
          code: "BAD_REQUEST",
          message:
            "parentId must refer to an existing comment on the same post",
        },
      });
    }
  }

  const comment = commentsStore.create({ postId, body, parentId });
  res.status(201).json({ data: comment });
}
