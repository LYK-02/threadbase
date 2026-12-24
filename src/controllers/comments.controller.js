import * as commentsStore from "../repositories/comments.store.js";
import * as postsStore from "../repositories/posts.store.js";
import { parsePositiveId } from "./posts.controller.js";

export function listComments(req, res) {
  const postId = parsePositiveId(req.params.postId);
  if (!postId) {
    return res.status(400).json({
      error: {
        code: "BAD_REQUEST",
        message: "postId must be a positive integer",
      },
    });
  }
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
  res.status(200).json({ data: comments, meta: { postId, total: comments.length } });
}

function validateComment(body) {
  if (typeof body === "string" && body.trim().length > 0) {
    return { clean: { body: body.trim() } };
  }
  return {
    error: { code: "BAD_REQUEST", message: "body must be a non-empty string" },
  };
}

export function createComment(req, res) {
  const postId = parsePositiveId(req.params.postId);
  if (!postId) {
    return res.status(400).json({
      error: {
        code: "BAD_REQUEST",
        message: "postId must be a positive integer",
      },
    });
  }
  const post = postsStore.findById(postId);
  if (!post) {
    return res.status(404).json({
      error: {
        code: "NOT_FOUND",
        message: "Post not found",
      },
    });
  }

  const { body, parentId = null } = req.body ?? {};
  const { error, clean } = validateComment(body);
  if (error) {
    return res.status(400).json({ error });
  }

  if (parentId !== null) {
    if (
      typeof parentId !== "number" ||
      !Number.isSafeInteger(parentId) ||
      parentId <= 0
    ) {
      return res.status(400).json({
        error: {
          code: "BAD_REQUEST",
          message: "parentId must be a positive integer",
        },
      });
    }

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


  const comment = commentsStore.create({ postId, body: clean.body, parentId });
  res.status(201).json({ data: comment });
}
