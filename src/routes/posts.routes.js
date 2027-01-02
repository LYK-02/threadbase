import { Router } from "express";
import * as postsController from "../controllers/posts.controller.js";

import commentsRouter from "./comments.routes.js";
import validate from "../middlewares/validate.js";
import * as postsValidators from "../validators/posts.validators.js";
import asyncHandler from "../utils/asyncHandler.js";

const router = Router();
router.get("/trending", asyncHandler(postsController.getTrendingPosts));

router.get(
  "/",
  postsValidators.listPostsRules,
  validate,
  asyncHandler(postsController.listPosts),
);

router.get(
  "/:id",
  postsValidators.postIdParam,
  validate,
  asyncHandler(postsController.getPostById),
);

router.post(
  "/",
  postsValidators.createPostRules,
  validate,
  asyncHandler(postsController.createPost),
);

router.put(
  "/:id",
  postsValidators.postIdParam,
  postsValidators.createPostRules,
  validate,
  asyncHandler(postsController.replacePost),
);

router.patch(
  "/:id",
  postsValidators.postIdParam,
  postsValidators.patchPostRules,
  validate,
  asyncHandler(postsController.patchPost),
);

router.delete(
  "/:id",
  postsValidators.postIdParam,
  validate,
  asyncHandler(postsController.deletePost),
);


router.use("/:postId/comments", commentsRouter);

export default router;
