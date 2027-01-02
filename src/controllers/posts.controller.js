import * as postsService from "../services/posts.service.js";
import { matchedData } from "express-validator";

export function listPosts(req, res) {
  const { sort = "new", limit = 20 } = matchedData(req, {
    locations: ["query"],
  });

  const result = postsService.listPosts({ sort, limit });
  res.status(200).json({
    data: result.posts,
    meta: { sort: result.sort, limit: result.limit },
  });
}

export function getTrendingPosts(req, res) {
  const { posts, limit } = postsService.getTrendingPosts(10);
  res.status(200).json({ data: posts, meta: { limit } });
}

export function getPostById(req, res) {
  const { id } = matchedData(req, { locations: ["params"] });
  const post = postsService.getPostById(id);

  res.status(200).json({ data: post });
}

export function createPost(req, res) {
  const { title, body, tags = [] } = matchedData(req, { locations: ["body"] });

  const post = postsService.createPost({title, body, tags});
  res.set("Location", `/api/v1/posts/${post.id}`);
  res.status(201).json({ data: post });
}

export function replacePost(req, res) {
  const { id } = matchedData(req, { locations: ["params"] });
  const { title, body, tags = [] } = matchedData(req, { locations: ["body"] });

  const post = postsService.replacePost(id, { title, body, tags });

  res.status(200).json({ data: post });
}

export function patchPost(req, res) {
  const { id } = matchedData(req, { locations: ["params"] });
  const updates = matchedData(req, { locations: ["body"] });

  const post = postsService.patchPost(id, updates);
  res.status(200).json({ data: post });
}

export function deletePost(req, res) {
  const { id } = matchedData(req, { locations: ["params"] });

  postsService.deletePost(id);

  res.status(204).end();
}
