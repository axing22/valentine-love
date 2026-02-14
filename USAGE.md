# 💕 情人节深度关系洞察 - 完整使用指南

## 📁 项目结构

```
valentine-love/
├── app/
│   ├── api/
│   │   ├── generate-questions/route.ts    # API: 生成10个深度问题
│   │   ├── evaluate-score/route.ts         # API: AI评分(70-100分)
│   │   └── generate-article/route.ts      # API: 生成专属文章
│   ├── layout.tsx                         # 全局布局
│   ├── page.tsx                           # 主页面(所有交互逻辑)
│   └── globals.css                        # 全局样式
├── lib/
│   ├── types.ts                           # TypeScript类型定义
│   └── questions.ts                       # 基础问题库(20个预设)
├── package.json                           # 项目配置
├── tailwind.config.ts                     # Tailwind CSS配置
├── tsconfig.json                         # TypeScript配置
├── start.sh                              # 快速启动脚本
└── README.md                             # 项目说明
```

## 🚀 快速开始

### 方法1: 使用启动脚本 (推荐)

```bash
cd valentine-love
./start.sh
```

### 方法2: 手动启动

```bash
cd valentine-love
npm install  # 首次运行需要安装依赖
npm run dev  # 启动开发服务器
```

启动成功后,访问: **http://localhost:3000**

## 🧪 测试API

### 方法1: 使用测试HTML页面 (推荐)

在浏览器中打开: `../test-valentine.html`

这个页面提供了三个测试功能:
1. **生成问题测试** - 测试AI生成问题API
2. **评分测试** - 测试AI评分API
3. **文章生成测试** - 测试AI生成文章API
4. **完整流程测试** - 一键测试所有API

### 方法2: 使用curl命令

```bash
# 1. 生成问题
curl -X POST http://localhost:3000/api/generate-questions \
  -H "Content-Type: application/json" \
  -d '{"identity": "心动恋人"}' | jq

# 2. 评分
curl -X POST http://localhost:3000/api/evaluate-score \
  -H "Content-Type": "application/json" \
  -d '{
    "identity": "心动恋人",
    "answers": [
      {
        "questionId": 1,
        "question": "你还记得第一次心跳加速是因为哪个瞬间吗?",
        "answer": "记得很清楚,那天她笑起来像阳光一样温暖",
        "wordCount": 20,
        "timestamp": "2026-02-14T12:00:00Z",
        "isSkipped": false
      }
    ]
  }' | jq

# 3. 生成文章
curl -X POST http://localhost:3000/api/generate-article \
  -H "Content-Type": "application/json" \
  -d '{
    "identity": "心动恋人",
    "total_score": 88,
    "answers": [],
    "highlights": ["她笑起来像阳光"],
    "style": "romantic"
  }' | jq
```

## 📱 用户使用流程

### Stage 1: 选择身份 (5秒)
- 用户选择三种身份之一:
  - **心动恋人**: 刚恋爱,热恋期
  - **灵魂伴侣**: 结婚/长期关系
  - **暧昧观察**: 暧昧期/刚认识

### Stage 2: 回答问题 (10分钟)
- 系统生成10个深度问题
- 用户逐个回答,每个至少20字
- 温馨提示:"说得越多,爱意越浓哦~"

### Stage 3: AI分析 (30秒)
- 系统调用AI分析回答的情感浓度
- 给出总分(70-100分)
- 提取2-3个高光片段

### Stage 4: 生成文章 (30秒)
- 用户选择文章风格:
  - **浪漫诗意**: 多用比喻,语言优美
  - **幽默轻松**: 语气活泼,会心一笑
  - **深度洞察**: 像咨询师一样分析
- 使用打字机效果展示文章
- 引用用户原话

### Stage 5: 分享给TA
- 截图保存文章
- 发送给伴侣

## 🔧 配置说明

### 修改API密钥

如果需要更换DeepSeek API密钥,编辑以下文件:

```typescript
// app/api/generate-questions/route.ts
// app/api/evaluate-score/route.ts
// app/api/generate-article/route.ts

const DEEPSEEK_API_KEY = 'your-api-key-here';
```

### 修改评分逻辑

编辑 `app/api/evaluate-score/route.ts` 中的评分逻辑:

```typescript
// 情人节加分
result.total_score = Math.min(100, Math.max(70, parsed.total_score));

// 如果要调整分数范围,修改这里的70和100
```

### 修改基础题库

编辑 `lib/questions.ts`:

```typescript
export const PRESET_QUESTIONS: Record<Identity, string[]> = {
  '心动恋人': [
    "你的问题1",
    "你的问题2",
    // ...
  ],
  // ...
};
```

### 修改文章风格

编辑 `app/api/generate-article/route.ts` 中的 `getSystemPrompt` 函数:

```typescript
const getSystemPrompt = (style: ArticleStyle): string => {
  const styleInstructions = {
    romantic: `你的风格说明...`,
    humorous: `你的风格说明...`,
    insightful: `你的风格说明...`,
  };
  // ...
};
```

## 🐛 常见问题

### 1. API调用失败

**症状**: 生成问题/评分/文章时出错

**解决方案**:
- 检查网络连接
- 确认DeepSeek API密钥是否正确
- 查看浏览器控制台错误信息

### 2. 问题生成太慢

**症状**: 选择身份后等待超过3秒

**解决方案**:
- 系统会自动使用预设问题降级
- 可以增加预设问题的数量(编辑 `lib/questions.ts`)

### 3. 评分分数太低

**症状**: 分数低于70分

**解决方案**:
- 这是正常现象,评分逻辑中有保护机制
- 如果所有分数都偏低,检查 `app/api/evaluate-score/route.ts` 的评分算法

### 4. 文章生成不理想

**症状**: 生成的文章不够个性化

**解决方案**:
- 尝试切换文章风格(浪漫/幽默/深度)
- 如果用户回答过于简短,会影响文章质量
- 可以编辑Prompt指令词优化生成效果

## 📊 性能优化

### 减少API调用成本

1. **增加预设问题数量**: 减少AI生成的依赖
2. **缓存问题结果**: 使用LocalStorage缓存已生成的问题
3. **批量处理**: 将多个API调用合并为一个

### 提升用户体验

1. **添加加载动画**: 所有API调用期间显示加载状态
2. **错误降级**: API失败时使用预设内容
3. **本地存储**: 使用LocalStorage保存回答,防止数据丢失

## 🚀 部署到生产环境

### Vercel部署 (推荐)

```bash
npm install -g vercel
vercel
```

### 其他平台

1. **构建项目**: `npm run build`
2. **启动生产服务器**: `npm start`
3. **使用PM2守护进程**: `pm2 start npm --name "valentine" -- start`

## 📝 自定义开发

### 添加新的身份

1. 编辑 `lib/types.ts`:

```typescript
export type Identity = '心动恋人' | '灵魂伴侣' | '暧昧观察' | '你的新身份';
```

2. 编辑 `lib/questions.ts`:

```typescript
export const PRESET_QUESTIONS: Record<Identity, string[]> = {
  // ...
  '你的新身份': [
    "问题1",
    "问题2",
  ],
};
```

3. 编辑 `app/page.tsx`:

```typescript
{(['心动恋人', '灵魂伴侣', '暧昧观察', '你的新身份'] as Identity[]).map((id) => (
  // ...
))}
```

### 添加新的文章风格

1. 编辑 `lib/types.ts`:

```typescript
export type ArticleStyle = 'romantic' | 'humorous' | 'insightful' | 'your-style';
```

2. 编辑 `app/api/generate-article/route.ts`:

```typescript
const getSystemPrompt = (style: ArticleStyle): string => {
  const styleInstructions = {
    // ...
    'your-style': `你的风格说明...`,
  };
  // ...
};
```

3. 编辑 `app/page.tsx`:

```typescript
const styles = ['romantic', 'humorous', 'insightful', 'your-style'] as ArticleStyle[];
```

## 📞 技术支持

如有问题,请检查:
1. 浏览器控制台错误信息
2. Next.js开发服务器日志
3. API响应内容(使用测试页面)

---

**💕 愿所有真诚的沟通都能换来温柔的理解。**
