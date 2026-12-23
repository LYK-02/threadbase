import { Router } from "express";
const router = Router();

router.get("/trending", (req, res) => {
  res.status(200).json({ data: [], meta: { note: "stub" } });
});

router.get("/", (req, res) => {
  const { limit, sort } = req.query;
  const parsedLimit = limit !== undefined ? Number(limit) : undefined;
  if (
    parsedLimit !== undefined &&
    (!Number.isInteger(parsedLimit) || parsedLimit <= 0)
  ) {
    return res.status(400).json({
      error: {
        code: "BAD_REQUEST",
        message: "limit must be a positive integer",
      },
    });
  }
  res.status(200).json({ data: [], meta: { limit: parsedLimit, sort } });
});

router.get("/:id", (req, res) => {
  const rawId = req.params.id;
  const id = Number(rawId);
  if (!/^\d+$/.test(rawId) || !Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      error: {
        code: "BAD_REQUEST",
        message: "post id must be a positive integer",
      },
    });
  }
  res.status(200).json({ data: { id } });
});

export default router;
