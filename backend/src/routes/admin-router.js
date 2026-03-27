import { Router } from "express";
import { z } from "zod";
import { ApiError } from "../lib/api-error.js";
import { Artifact } from "../models/artifact.js";
import { adminGuard } from "../middleware/auth-guard.js";
import { routeWrap } from "../middleware/error-mw.js";
import { validateBody } from "../middleware/validate-body.js";

const artifactFormSchema = z.object({
  title: z.string().trim().min(2, "请输入文物名称").max(40, "名称不能超过40字"),
  era: z.string().trim().min(1, "请输入年代").max(30, "年代不能超过30字"),
  material: z.string().trim().min(1, "请输入材质").max(30, "材质不能超过30字"),
  museum: z.string().trim().min(1, "请输入馆藏地").max(40, "馆藏地不能超过40字"),
  sourcePlace: z.string().trim().min(1, "请输入来源地").max(40, "来源地不能超过40字"),
  imageUrl: z.string().url("请输入合法图片地址"),
  intro: z.string().trim().min(8, "简介至少8字").max(120, "简介不能超过120字"),
  detailText: z.string().trim().min(20, "详情至少20字").max(600, "详情不能超过600字"),
  tags: z.array(z.string().trim().min(1)).min(1, "请至少填写一个标签").max(6, "标签最多6个")
});

export const adminRouter = Router();

adminRouter.use(adminGuard);

adminRouter.get(
  "/overview",
  routeWrap(async (_req, res) => {
    const [artifactCount, hotList, commentRows] = await Promise.all([
      Artifact.countDocuments(),
      Artifact.find()
        .sort({ likes: -1, views: -1 })
        .limit(5)
        .lean(),
      Artifact.aggregate([
        {
          $project: {
            commentSize: {
              $size: "$comments"
            }
          }
        },
        {
          $group: {
            _id: null,
            total: {
              $sum: "$commentSize"
            }
          }
        }
      ])
    ]);

    const commentCount = commentRows[0]?.total || 0;

    res.json({
      artifactCount,
      commentCount,
      hotList
    });
  })
);

adminRouter.get(
  "/artifacts",
  routeWrap(async (_req, res) => {
    const rows = await Artifact.find().sort({ updatedAt: -1 }).lean();
    res.json({
      items: rows
    });
  })
);

adminRouter.post(
  "/artifacts",
  validateBody(artifactFormSchema),
  routeWrap(async (req, res) => {
    const saved = await Artifact.create(req.body);
    res.status(201).json(saved);
  })
);

adminRouter.put(
  "/artifacts/:id",
  validateBody(artifactFormSchema),
  routeWrap(async (req, res) => {
    const saved = await Artifact.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!saved) {
      throw new ApiError(404, "文物不存在");
    }

    res.json(saved);
  })
);

adminRouter.delete(
  "/artifacts/:id",
  routeWrap(async (req, res) => {
    const saved = await Artifact.findByIdAndDelete(req.params.id);
    if (!saved) {
      throw new ApiError(404, "文物不存在");
    }

    res.json({
      message: "删除成功"
    });
  })
);
