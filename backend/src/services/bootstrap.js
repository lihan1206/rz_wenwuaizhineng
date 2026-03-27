import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { appEnv } from "../config.js";
import { logger } from "../lib/logger.js";
import { AdminUser } from "../models/admin-user.js";
import { Artifact } from "../models/artifact.js";

const starterArtifacts = [
  {
    title: "青铜爵",
    era: "商代晚期",
    material: "青铜",
    museum: "中国国家博物馆",
    sourcePlace: "河南安阳",
    intro: "商代常见温酒器，器形挺拔，兼具礼制与实用价值。",
    detailText:
      "这件青铜爵流口细长，双柱高耸，腹部略鼓，三足外撇，体现出商代礼器的威严气质。它不仅用于温酒，也常出现于祭祀礼仪，是理解青铜文明与等级制度的重要器物。",
    imageUrl: "http://localhost:8000/static/images/qingtong-jue.svg",
    tags: ["青铜器", "酒器", "祭祀"]
  },
  {
    title: "唐三彩马",
    era: "唐代",
    material: "陶",
    museum: "陕西历史博物馆",
    sourcePlace: "陕西西安",
    intro: "施釉斑斓、姿态昂扬，是盛唐审美与丝路文化的缩影。",
    detailText:
      "唐三彩马以黄、绿、白三色交融为特点，常作为随葬明器出现。它呈现出马匹健硕、昂首挺胸的形态，反映了唐代开放自信的社会气象，也折射出当时交通与贸易的繁盛。",
    imageUrl: "http://localhost:8000/static/images/tangsancai-ma.svg",
    tags: ["唐三彩", "陶器", "丝绸之路"]
  },
  {
    title: "白玉龙纹佩",
    era: "战国",
    material: "玉",
    museum: "上海博物馆",
    sourcePlace: "湖北随州",
    intro: "线条细密，纹饰灵动，体现战国时期高超的琢玉技艺。",
    detailText:
      "龙纹佩选用温润白玉雕琢而成，边缘打磨细致，纹样层层翻卷，富有流动感。它既是身份象征，也承载着古人对祥瑞与秩序的想象，是研究战国礼玉体系的重要样本。",
    imageUrl: "http://localhost:8000/static/images/baiyu-longpei.svg",
    tags: ["玉器", "龙纹", "礼制"]
  },
  {
    title: "越窑青瓷执壶",
    era: "五代",
    material: "瓷",
    museum: "浙江省博物馆",
    sourcePlace: "浙江慈溪",
    intro: "釉色清润如湖水，造型秀雅，展现越窑青瓷成熟风貌。",
    detailText:
      "越窑青瓷执壶胎质坚致，通体施青釉，色泽含蓄而富有层次。弯流与长柄衔接自然，整体轮廓轻盈匀称，是江南制瓷工艺迈向成熟阶段的典型代表。",
    imageUrl: "http://localhost:8000/static/images/yueyao-zhihu.svg",
    tags: ["瓷器", "越窑", "日用器"]
  }
];

export async function connectAndSeed() {
  mongoose.set("strictQuery", true);
  await mongoose.connect(appEnv.MONGO_URI);
  logger.info("MongoDB 已连接");

  const adminPwd = await bcrypt.hash(appEnv.ADMIN_PASSWORD, 10);
  await AdminUser.findOneAndUpdate(
    { username: appEnv.ADMIN_USERNAME },
    {
      username: appEnv.ADMIN_USERNAME,
      passwordHash: adminPwd,
      nickName: "馆务管理员"
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true
    }
  );

  const total = await Artifact.countDocuments();
  if (!total) {
    await Artifact.insertMany(starterArtifacts);
    logger.info("已写入初始文物数据");
  }
}
