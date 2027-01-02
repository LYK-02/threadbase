import { body, param, query } from "express-validator";

export const postIdParam = [
  param("id")
    .matches(/^\d+$/)
    .isInt({
      min: 1,
      max: Number.MAX_SAFE_INTEGER,
      allow_leading_zeroes: false,
    })
    .withMessage("Post ID must be a positive integer")
    .toInt(),
];

export const nestedPostIdParam = [
  param("postId")
    .matches(/^\d+$/)
    .isInt({
      min: 1,
      max: Number.MAX_SAFE_INTEGER,
      allow_leading_zeroes: false,
    })
    .withMessage("Post ID must be a positive integer")
    .toInt(),
];

export const listPostsRules = [
  query("sort")
    .optional()
    .isString()
    .isIn(["new", "top"])
    .withMessage("sort must be either 'new' or 'top'"),
  query("limit")
    .optional()
    .isString()
    .matches(/^\d+$/)
    .isInt({
      min: 1,
      max: 50,
      allow_leading_zeroes: false,
    })
    .withMessage("limit must be an integer between 1 and 50")
    .toInt(),
];

export const createPostRules = [
  body("title")
    .isString()
    .trim()
    .isLength({ min: 5, max: 150 })
    .withMessage("title must be between 5 and 150 characters"),

  body("body")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("body must be a non-empty string"),

  body("tags")
    .optional()
    .isArray({ max: 10 })
    .withMessage("tags must be an array of at most 10 strings"),

  body("tags.*").isString().withMessage("each tag must be a string"),
];

export const patchPostRules = [
  body("title")
    .optional()
    .isString()
    .trim()
    .isLength({ min: 5, max: 150 })
    .withMessage("title must be between 5 and 150 characters"),

  body("body")
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .withMessage("body must be a non-empty string"),

  body("tags")
    .optional()
    .isArray({ max: 10 })
    .withMessage("tags must be an array of at most 10 strings"),

  body("tags.*").optional().isString().withMessage("each tag must be a string"),
];

export const createCommentRules = [
  body("body")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("body must be a non-empty string"),

  body("parentId")
    .optional({ values: "null" })
    .custom((v) => typeof v === "number" && Number.isSafeInteger(v) && v > 0)
    .withMessage("parentId must be a positive integer"),
];
