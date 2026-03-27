import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().trim().min(1, "请输入账号"),
  password: z.string().trim().min(1, "请输入密码")
});

export const askSchema = z.object({
  question: z.string().trim().min(2, "问题至少2个字").max(120, "问题不能超过120字")
});

export const commentSchema = z.object({
  userName: z.string().trim().min(2, "昵称至少2个字").max(30, "昵称不能超过30字"),
  content: z.string().trim().min(2, "评论至少2个字").max(300, "评论不能超过300字")
});

export const artifactSchema = z.object({
  title: z.string().trim().min(2, "请输入文物名称").max(40, "名称不能超过40字"),
  era: z.string().trim().min(1, "请输入年代").max(30, "年代不能超过30字"),
  material: z.string().trim().min(1, "请输入材质").max(30, "材质不能超过30字"),
  museum: z.string().trim().min(1, "请输入馆藏地").max(40, "馆藏地不能超过40字"),
  sourcePlace: z.string().trim().min(1, "请输入来源地").max(40, "来源地不能超过40字"),
  imageUrl: z.string().url("请输入合法图片地址"),
  intro: z.string().trim().min(8, "简介至少8字").max(120, "简介不能超过120字"),
  detailText: z.string().trim().min(20, "详情至少20字").max(600, "详情不能超过600字"),
  tagsText: z.string().trim().min(1, "请填写标签")
});

export function pickError(err, fallback = "提交内容有误") {
  return err?.issues?.[0]?.message || fallback;
}
