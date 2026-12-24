import { Router } from "express";
import * as postsController from "../controllers/posts.controller.js";
import * as commentsController from "../controllers/comments.controller.js";

const router = Router();
router.get("/trending", postsController.getTrendingPosts);

router.get("/", postsController.listPosts);

router.get("/:id", postsController.getPostById);

router.post("/", postsController.createPost);

router.put("/:id", postsController.replacePost);

router.patch("/:id", postsController.patchPost);

router.delete("/:id", postsController.deletePost);

router.get("/:postId/comments", commentsController.listComments);

  
router.post("/:postId/comments", commentsController.createComment);

export default router;
