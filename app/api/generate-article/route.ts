import { NextRequest, NextResponse } from 'next/server';
import { getTitleByScore } from '@/lib/questions';
import { Identity, Answer, ArticleStyle } from '@/lib/types';

const DEEPSEEK_API_KEY = 'sk-c1a8ede66f5e479b8c11ef9abbfa3197';

const getSystemPrompt = (style: ArticleStyle): string => {
  const styleInstructions = {
    romantic: `文章风格要求: 浪漫诗意
- 多用比喻、排比,如"你们的爱像春日晚风,温柔而绵长"
- 语言优美,富有画面感
- 可以引用诗句或名言`,
    humorous: `文章风格要求: 幽默轻松
- 语气活泼,可以适当调侃,如"你们这波操作,我给满分!"
- 避免过于正式
- 让读者会心一笑`,
    insightful: `文章风格要求: 深度洞察
- 像心理咨询师一样分析你们的互动模式
- 有深度但不沉重
- 给出有见地的观察`,
  };

  return `你是一位极其擅长捕捉细腻情感的治愈系作家。请根据以下数据撰写一篇情人节专属文章。

${styleInstructions[style]}

核心要求:
1. **必须引用用户的原话** (至少2处),格式:
   - 当你提到"用户的原话"时,我能感受到那份情感。

2. 文章结构:
   - 开头: 温暖的称呼 + 总体印象
   - 中间: 分析2-3个具体的回答,引用原话
   - 结尾: 升华主题 + 情人节祝福

3. 如果总分较低(70-79分),要**温和鼓励**而非批评:
   - 示例:"虽然分数不算特别高,但每一份真诚的表达都值得被珍惜。爱是一场漫长的修行,你们正在路上。"

4. 结尾必须包含:
   - 一句升华主题的话
   - 标注日期: 2026年2月14日

5. 字数控制在 **300-500字**,段落分明

6. 语气必须:
   - 温暖、真诚、像朋友聊天
   - 避免AI感(如"综上所述""因此""首先""其次"等词)
   - 可以用"读着你的回答,我不禁想到..."这样的自然过渡

直接返回纯文本文章,不要JSON格式,不要有其他说明文字。`;
};

export async function POST(request: NextRequest) {
  try {
    const { identity, total_score, answers, highlights, style = 'romantic', userName = '朋友', partnerName = '' } = await request.json();

    if (!identity || !answers || !Array.isArray(answers)) {
      return NextResponse.json({ error: '缺少必要参数' }, { status: 400 });
    }

    const title = getTitleByScore(total_score);

    // 构建用户输入
    const highlightsText = highlights && highlights.length > 0
      ? highlights.map((h: string) => `- ${h}`).join('\n')
      : answers.slice(0, 3).map((a: Answer) => `- 问题: ${a.question}\n  回答: ${a.answer}`).join('\n');

    const userPrompt = `身份: ${identity}
总分: ${total_score}/100
称号: ${title}
用户名字: ${userName}
伴侣名字: ${partnerName || '未提供'}

用户的高光片段/回答:
${highlightsText}

请生成一篇${total_score < 80 ? '温和鼓励的' : '温暖浪漫的'}文章。要求:
1. 开头称呼用"亲爱的${userName}"而不是"亲爱的朋友"
2. 结尾署名用"—— ${partnerName || '你的伴侣'}"而不是默认署名
3. 文章中可以用"${userName}"和"${partnerName || 'TA'}"来称呼,让文章更个性化`;

    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: getSystemPrompt(style) },
          { role: 'user', content: userPrompt },
        ],
        temperature: 1.2,
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`DeepSeek API error: ${response.status}`);
    }

    const data = await response.json();
    const article = data.choices[0].message.content;

    return NextResponse.json({ article });

  } catch (error) {
    console.error('生成文章失败:', error);
    // 降级方案:返回默认文章
    const { total_score, identity } = await request.json();
    const title = getTitleByScore(total_score || 75);

    const defaultArticle = `亲爱的${identity}:

在这个充满爱意的情人节,我读完了你的回答,感受到了一份真诚的心意。

${total_score < 80 ? '爱是一场漫长的修行,不需要完美,只需要真实。你们正在路上,这就够了。' : '从你的字里行间,我看到了一份珍贵的情感。爱不仅仅是心动,更是愿意为对方付出的真心。'}

愿这份来自2月14日的温暖,能陪伴你们走过未来的每一个春夏秋冬。

2026年2月14日 · 情人节`;

    return NextResponse.json({ article: defaultArticle });
  }
}
