import { Router } from "express";
import { z } from "zod";
import { ApiError } from "../lib/api-error.js";
import { Artifact } from "../models/artifact.js";
import { routeWrap } from "../middleware/error-mw.js";
import { validateBody } from "../middleware/validate-body.js";
import { replyQuestion } from "../services/qa-engine.js";

const commentSchema = z.object({
  userName: z.string().trim().min(2, "请输入昵称").max(30, "昵称不能超过30字"),
  content: z.string().trim().min(2, "请输入评论内容").max(300, "评论不能超过300字")
});

const askSchema = z.object({
  question: z.string().trim().min(2, "请输入问题").max(120, "问题不能超过120字")
});

export const artifactRouter = Router();

artifactRouter.get(
  "/",
  routeWrap(async (req, res) => {
    const { keyword = "", tag = "" } = req.query;
    const matcher = {};

    if (keyword) {
      matcher.$or = [
        { title: { $regex: keyword, $options: "i" } },
        { era: { $regex: keyword, $options: "i" } },
        { material: { $regex: keyword, $options: "i" } },
        { museum: { $regex: keyword, $options: "i" } },
        { tags: { $elemMatch: { $regex: keyword, $options: "i" } } }
      ];
    }

    if (tag) {
      matcher.tags = tag;
    }

    const rows = await Artifact.find(matcher)
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      items: rows
    });
  })
);

artifactRouter.get(
  "/tags",
  routeWrap(async (_req, res) => {
    const tags = await Artifact.aggregate([
      { $unwind: "$tags" },
      { $group: { _id: "$tags", amount: { $sum: 1 } } },
      { $sort: { amount: -1, _id: 1 } }
    ]);

    res.json({
      items: tags.map((item) => ({
        tagName: item._id,
        amount: item.amount
      }))
    });
  })
);

artifactRouter.get(
  "/:id",
  routeWrap(async (req, res) => {
    const item = await Artifact.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    );

    if (!item) {
      throw new ApiError(404, "文物不存在");
    }

    const recommend = await Artifact.find({
      _id: { $ne: item._id },
      tags: { $in: item.tags }
    })
      .sort({ likes: -1, createdAt: -1 })
      .limit(3)
      .lean();

    res.json({
      item,
      recommend
    });
  })
);

artifactRouter.post(
  "/:id/like",
  routeWrap(async (req, res) => {
    const item = await Artifact.findByIdAndUpdate(
      req.params.id,
      { $inc: { likes: 1 } },
      { new: true }
    );

    if (!item) {
      throw new ApiError(404, "文物不存在");
    }

    res.json({
      likes: item.likes
    });
  })
);

artifactRouter.post(
  "/:id/comments",
  validateBody(commentSchema),
  routeWrap(async (req, res) => {
    const item = await Artifact.findById(req.params.id);
    if (!item) {
      throw new ApiError(404, "文物不存在");
    }

    item.comments.unshift({
      userName: req.body.userName,
      content: req.body.content
    });
    await item.save();

    res.status(201).json({
      comments: item.comments
    });
  })
);

artifactRouter.post(
  "/:id/ask",
  validateBody(askSchema),
  routeWrap(async (req, res) => {
    const item = await Artifact.findById(req.params.id);
    if (!item) {
      throw new ApiError(404, "文物不存在");
    }

    res.json(replyQuestion(item, req.body.question));
  })
);
