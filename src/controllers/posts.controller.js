import * as postStore from "../repositories/posts.store.js";
import * as commentsStore from "../repositories/comments.store.js";

export function parsePositiveId(rawId) {
  const id = Number(rawId);
  if (!/^\d+$/.test(rawId) || !Number.isSafeInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

export function listPosts(req, res) {
  const { sort = "new", limit } = req.query;
  if (sort !== "new" && sort !== "top") {
    return res.status(400).json({
      error: {
        code: "BAD_REQUEST",
        message: "sort must be either 'new' or 'top'",
      },
    });
  }

  let finalLimit = 20;
  if (limit !== undefined) {
    const parsedLimit = typeof limit === "string" ? Number(limit) : NaN;
    if (
      typeof limit !== "string" ||
      !/^\d+$/.test(limit) ||
      !Number.isSafeInteger(parsedLimit) ||
      parsedLimit <= 0
    ) {
      return res.status(400).json({
        error: {
          code: "BAD_REQUEST",
          message: "limit must be a positive integer",
        },
      });
    }
    if (parsedLimit > 50) {
      return res.status(400).json({
        error: {
          code: "BAD_REQUEST",
          message: "limit must be at most 50",
        },
      });
    }
    finalLimit = parsedLimit;
  }

  const posts = postStore.getAll({ sort, limit: finalLimit });
  res.status(200).json({ data: posts, meta: { sort, limit: finalLimit } });
}

export function getTrendingPosts(req, res) {
  const posts = postStore.getTrending(10);
  res.status(200).json({ data: posts, meta: { limit: 10 } });
}

export function getPostById(req, res) {
  const id = parsePositiveId(req.params.id);
  if (!id) {
    return res.status(400).json({
      error: {
        code: "BAD_REQUEST",
        message: "post id must be a positive integer",
      },
    });
  }
  const post = postStore.findById(id);
  if (!post) {
    return res
      .status(404)
      .json({ error: { code: "NOT_FOUND", message: "Post not found" } });
  }
  res.status(200).json({ data: post });
}

function validateFullPost({ title, body, tags = [] }) {
  if (typeof title !== "string" || title.trim().length < 5 || title.trim().length > 150) {
    return { error: "title must be between 5 and 150 characters" };
  }
  if (typeof body !== "string" || body.trim().length === 0) {
    return { error: "body must be a non-empty string" };
  }
  if (!Array.isArray(tags) || !tags.every((t) => typeof t === "string")) {
    return { error: "tags must be an array of strings" };
  }
  return { clean: { title: title.trim(), body: body.trim(), tags } };
}

export function createPost(req, res) {
  const { error, clean } = validateFullPost(req.body ?? {});
  if (error) {
    return res
      .status(400)
      .json({ error: { code: "BAD_REQUEST", message: error } });
  }
  const post = postStore.create(clean);
  res.set("Location", `/api/v1/posts/${post.id}`);
  res.status(201).json({ data: post });
}

export function replacePost(req, res) {
  const id = parsePositiveId(req.params.id);
  if (!id) {
    return res.status(400).json({
      error: {
        code: "BAD_REQUEST",
        message: "post id must be a positive integer",
      },
    });
  }

  const { error, clean } = validateFullPost(req.body ?? {});
  if (error) {
    return res
      .status(400)
      .json({ error: { code: "BAD_REQUEST", message: error } });
  }

  const post = postStore.replace(id, clean);
  if (!post) {
    return res
      .status(404)
      .json({ error: { code: "NOT_FOUND", message: "Post not found" } });
  }
  res.status(200).json({ data: post });
}

export function patchPost(req, res) {
  const id = parsePositiveId(req.params.id);
  if (!id) {
    return res.status(400).json({
      error: {
        code: "BAD_REQUEST",
        message: "post id must be a positive integer",
      },
    });
  }

  const { title, body, tags } = req.body ?? {};
  const updates = {};

  if (title !== undefined) {
    if (typeof title !== "string" || title.trim().length < 5|| title.trim().length > 150) {
      return res.status(400).json({
        error: {
          code: "BAD_REQUEST",
          message: "title must be between 5 and 150 characters",
        },
      });
    }
    updates.title = title.trim();
  }

  if (body !== undefined) {
    if (typeof body !== "string" || body.trim().length === 0) {
      return res.status(400).json({
        error: {
          code: "BAD_REQUEST",
          message: "body must be a non-empty string",
        },
      });
    }
    updates.body = body.trim();
  }

  if (tags !== undefined) {
    if (!Array.isArray(tags) || !tags.every((t) => typeof t === "string")) {
      return res.status(400).json({
        error: {
          code: "BAD_REQUEST",
          message: "tags must be an array of strings",
        },
      });
    }
    updates.tags = tags;
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      error: {
        code: "BAD_REQUEST",
        message: "Provide at least one valid field to update",
      },
    });
  }

  const post = postStore.update(id, updates);
  if (!post) {
    return res
      .status(404)
      .json({ error: { code: "NOT_FOUND", message: "Post not found" } });
  }
  res.status(200).json({ data: post });
}

export function deletePost(req, res) {
  const id = parsePositiveId(req.params.id);
  if (!id) {
    return res.status(400).json({
      error: {
        code: "BAD_REQUEST",
        message: "post id must be a positive integer",
      },
    });
  }

  const deleted = postStore.remove(id);
  if (!deleted) {
    return res
      .status(404)
      .json({ error: { code: "NOT_FOUND", message: "Post not found" } });
  }
  commentsStore.removeByPostId(id);

  res.status(204).end();
}