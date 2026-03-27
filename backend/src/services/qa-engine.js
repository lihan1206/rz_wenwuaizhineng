const fieldMap = [
  {
    keys: ["朝代", "年代", "时期"],
    answer: (item) => `${item.title}的年代为${item.era}。`
  },
  {
    keys: ["材质", "材料", "什么做的"],
    answer: (item) => `${item.title}主要材质是${item.material}。`
  },
  {
    keys: ["哪里", "出土", "来源", "发现"],
    answer: (item) => `${item.title}相关出土地或来源地为${item.sourcePlace}。`
  },
  {
    keys: ["馆藏", "收藏", "博物馆"],
    answer: (item) => `${item.title}现藏于${item.museum}。`
  },
  {
    keys: ["用途", "做什么", "有什么用"],
    answer: (item) => `${item.title}的核心介绍：${item.detailText}`
  },
  {
    keys: ["是什么", "介绍", "简介"],
    answer: (item) => `${item.title}：${item.intro}`
  }
];

export function replyQuestion(artifact, rawQuestion) {
  const text = rawQuestion.trim();
  const hit = fieldMap.find((rule) => rule.keys.some((key) => text.includes(key)));

  if (hit) {
    return {
      question: text,
      answer: hit.answer(artifact)
    };
  }

  return {
    question: text,
    answer: `${artifact.title}属于${artifact.era}，材质为${artifact.material}，现藏于${artifact.museum}。如果你想了解朝代、材质、用途或馆藏信息，可以继续追问。`
  };
}
