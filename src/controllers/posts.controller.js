import * as postStore from "../repositories/posts.store.js";
import * as commentsStore from "../repositories/comments.store.js";

import { matchedData } from "express-validator";

export function listPosts(req, res) {
  const { sort = "new", limit = 20 } = matchedData(req, {
    locations: ["query"],
  });

  const posts = postStore.getAll({ sort, limit });
  res.status(200).json({ data: posts, meta: { sort, limit } });
}

export function getTrendingPosts(req, res) {
  const posts = postStore.getTrending(10);
  res.status(200).json({ data: posts, meta: { limit: 10 } });
}

export function getPostById(req, res) {
  const { id } = matchedData(req, { locations: ["params"] });
  const post = postStore.findById(id);
  if (!post) {
    return res
      .status(404)
      .json({ error: { code: "NOT_FOUND", message: "Post not found" } });
  }
  res.status(200).json({ data: post });
}

export function createPost(req, res) {
  const { title, body, tags = [] } = matchedData(req, { locations: ["body"] });
  const post = postStore.create({ title, body, tags });
  res.set("Location", `/api/v1/posts/${post.id}`);
  res.status(201).json({ data: post });
}

export function replacePost(req, res) {
  const { id } = matchedData(req, { locations: ["params"] });
  const { title, body, tags = [] } = matchedData(req, { locations: ["body"] });

  const post = postStore.replace(id, { title, body, tags });
  if (!post) {
    return res
      .status(404)
      .json({ error: { code: "NOT_FOUND", message: "Post not found" } });
  }
  res.status(200).json({ data: post });
}

export function patchPost(req, res) {
  const { id } = matchedData(req, { locations: ["params"] });
  const updates = matchedData(req, { locations: ["body"] });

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
  const { id } = matchedData(req, { locations: ["params"] });

  const deleted = postStore.remove(id);
  if (!deleted) {
    return res
      .status(404)
      .json({ error: { code: "NOT_FOUND", message: "Post not found" } });
  }
  commentsStore.removeByPostId(id);

  res.status(204).end();
}
