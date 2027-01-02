import { Router } from "express";
import * as postsController from "../controllers/posts.controller.js";

import commentsRouter from "./comments.routes.js";
import validate from "../middlewares/validate.js";
import * as postsValidators from "../validators/posts.validators.js";

const router = Router();
router.get("/trending", postsController.getTrendingPosts);

router.get(
  "/",
  postsValidators.listPostsRules,
  validate,
  postsController.listPosts,
);

router.get(
  "/:id",
  postsValidators.postIdParam,
  validate,
  postsController.getPostById,
);

router.post(
  "/",
  postsValidators.createPostRules,
  validate,
  postsController.createPost,
);

router.put(
  "/:id",
  postsValidators.postIdParam,
  postsValidators.createPostRules,
  validate,
  postsController.replacePost,
);

router.patch(
  "/:id",
  postsValidators.postIdParam,
  postsValidators.patchPostRules,
  validate,
  postsController.patchPost,
);

router.delete(
  "/:id",
  postsValidators.postIdParam,
  validate,
  postsController.deletePost,
);


router.use("/:postId/comments", commentsRouter);

export default router;
