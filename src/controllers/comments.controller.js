import * as commentsService from "../services/comments.service.js";
import { matchedData } from "express-validator";

export function listComments(req, res) {
  const { postId } = matchedData(req, { locations: ["params"] });

  const comments = commentsService.listComments(postId);

  res
    .status(200)
    .json({ data: comments, meta: { postId, total: comments.length } });
}

export function createComment(req, res) {
  const { postId } = matchedData(req, { locations: ["params"] });
  const { body, parentId } = matchedData(req, { locations: ["body"] });

  const comment = commentsService.createComment(postId, { body, parentId });
  res.status(201).json({ data: comment });
}