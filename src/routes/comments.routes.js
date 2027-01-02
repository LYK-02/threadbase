import { Router } from "express";
import * as postsValidators from "../validators/posts.validators.js";
import validate from "../middlewares/validate.js";
import * as commentsController from "../controllers/comments.controller.js";

const router = Router({ mergeParams: true });

router.get(
  "/",
  postsValidators.nestedPostIdParam,
  validate,
  commentsController.listComments,
);
router.post(
  "/",
  postsValidators.nestedPostIdParam,
  postsValidators.createCommentRules,
  validate,
  commentsController.createComment,
);


export default router;