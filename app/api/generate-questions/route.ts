import { NextRequest, NextResponse } from 'next/server';
import { PRESET_QUESTIONS } from '@/lib/questions';
import { Identity } from '@/lib/types';

const DEEPSEEK_API_KEY = 'sk-c1a8ede66f5e479b8c11ef9abbfa3197';

const SYSTEM_PROMPT = `你是一位拥有10年经验的情感咨询师。请为用户生成10个深刻、温暖、能引发深度回忆的问题。

要求:
1. 避开肤浅问题(如"爱吃什么""喜欢的颜色"),转向:
   - 第一次心动的瞬间
   - 对方让你感动的细节
   - 对未来的共同期待
   - 只有你们知道的默契
2. 每个问题要具体,能引导用户写出至少20字的回答
3. 语气要温柔,像朋友聊天一样
4. 必须返回严格的JSON格式,不要有其他文字

返回格式:
{"questions": ["问题1", "问题2", "问题3", "问题4", "问题5", "问题6", "问题7", "问题8", "问题9", "问题10"]}`;

export async function POST(request: NextRequest) {
  try {
    const { identity } = await request.json();

    if (!identity) {
      return NextResponse.json({ error: '缺少身份参数' }, { status: 400 });
    }

    // 1. 获取预设问题
    const presetQuestions = PRESET_QUESTIONS[identity as Identity] || [];

    // 2. 调用AI生成新问题
    const userPrompt = `请为身份为【${identity}】的用户生成10个深刻的情感问题。`;

    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
        temperature: 1.3,
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`DeepSeek API error: ${response.status}`);
    }

    const data = await response.json();
    const aiContent = data.choices[0].message.content;

    // 解析AI返回的JSON
    let aiQuestions: string[] = [];
    try {
      // 尝试提取JSON部分
      const jsonMatch = aiContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        aiQuestions = parsed.questions || [];
      }
    } catch (error) {
      console.error('解析AI问题失败:', error);
    }

    // 3. 混合所有问题并随机选择10个
    const allQuestions = [...presetQuestions, ...aiQuestions];
    const selectedQuestions = shuffleArray(allQuestions).slice(0, 10);

    // 如果问题不足10个,用预设问题补充
    const finalQuestions = selectedQuestions.length < 10
      ? [...selectedQuestions, ...presetQuestions].slice(0, 10)
      : selectedQuestions;

    return NextResponse.json({
      questions: finalQuestions,
      source: 'hybrid',
    });

  } catch (error) {
    console.error('生成问题失败:', error);
    // 降级方案:只返回预设问题
    const presetQuestions = PRESET_QUESTIONS[(await request.json()).identity as Identity] || PRESET_QUESTIONS['心动恋人'];
    return NextResponse.json({
      questions: presetQuestions.slice(0, 10),
      source: 'preset',
    });
  }
}

// Fisher-Yates 洗牌算法
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
