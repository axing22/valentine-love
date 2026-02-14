# 💕 快速参考卡片

## 🚀 一键启动

```bash
cd valentine-love
./start.sh
```

访问: http://localhost:3000

## 🧪 测试API

打开: `../test-valentine.html`

## 📁 核心文件

```
app/page.tsx                 # 主页面(所有交互)
app/api/generate-questions/ # 生成问题API
app/api/evaluate-score/     # 评分API
app/api/generate-article/   # 生成文章API
lib/questions.ts            # 问题库
lib/types.ts               # 类型定义
```

## 🔑 API密钥位置

```typescript
// 在这三个文件中:
// app/api/generate-questions/route.ts
// app/api/evaluate-score/route.ts
// app/api/generate-article/route.ts

const DEEPSEEK_API_KEY = 'sk-c1a8ede66f5e479b8c11ef9abbfa3197';
```

## 📝 修改问题库

编辑: `lib/questions.ts`

```typescript
export const PRESET_QUESTIONS: Record<Identity, string[]> = {
  '心动恋人': [
    "你的问题1",
    "你的问题2",
  ],
};
```

## 🎨 修改评分范围

编辑: `app/api/evaluate-score/route.ts`

```typescript
// 情人节限定:分数70-100
result.total_score = Math.min(100, Math.max(70, parsed.total_score));
//                           ↑最大值    ↑最小值
```

## 📊 数据流

```
用户选择身份
    ↓
生成问题 (预设+AI)
    ↓
用户回答10个问题
    ↓
AI评分 (长度/情感/真诚)
    ↓
生成文章 (引用原话)
    ↓
展示结果 (打字机效果)
```

## 🎯 三种身份

- **心动恋人**: 刚恋爱,热恋期
- **灵魂伴侣**: 结婚/长期关系
- **暧昧观察**: 暧昧期/刚认识

## 🎨 三种文章风格

- **浪漫诗意**: 多用比喻,语言优美
- **幽默轻松**: 语气活泼,会心一笑
- **深度洞察**: 像咨询师一样分析

## 🔧 常用命令

```bash
npm run dev      # 开发模式
npm run build    # 构建生产版本
npm run start    # 启动生产服务器
npm run lint     # 代码检查
```

## 🐛 调试技巧

1. 打开浏览器开发者工具(F12)
2. 查看Console标签页的错误
3. 查看Network标签页的API请求
4. 使用test-valentine.html单独测试API

## 📱 移动端测试

1. 启动开发服务器
2. 查看电脑IP地址: `ifconfig` 或 `ipconfig`
3. 手机访问: `http://你的IP:3000`

## 💾 数据存储

所有数据存储在浏览器LocalStorage,不会上传服务器。

## 🎁 资源链接

- Next.js文档: https://nextjs.org/docs
- Tailwind CSS: https://tailwindcss.com/docs
- Framer Motion: https://www.framer.com/motion/
- DeepSeek API: https://platform.deepseek.com/

---

**💕 愿所有真诚的沟通都能换来温柔的理解。**
