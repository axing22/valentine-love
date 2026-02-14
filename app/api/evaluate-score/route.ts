import { NextRequest, NextResponse } from 'next/server';
import { Identity, Answer, ScoreResult } from '@/lib/types';

const DEEPSEEK_API_KEY = 'sk-c1a8ede66f5e479b8c11ef9abbfa3197';

const SYSTEM_PROMPT = `你是一位极其擅长理解情感的AI助手。请分析用户对10个问题的回答,评估他们的情感浓度。

评估维度:
1. **回答的长度和深度** (30分): 回答越长、越具体,分数越高
2. **情感词密度** (40分): 提到"爱、喜欢、心动、感动、幸福、开心、温暖"等正向情感词,每个+5分
3. **真诚度** (30分): 有具体故事/场景描述+20分,有情感表达+10分

特殊要求:
- 今天是情人节,请适当给高一些的分数(基础分+20分)
- 最终分数控制在 **70-100** 之间
- 如果用户回答敷衍(如"不知道""随便"),分数也要给到60-70(情人节宽容度)
- 提取2-3个用户回答中的高光片段(具体的、有情感的表达)

返回格式(严格的JSON):
{
  "total_score": 85,
  "score_details": {
    "length_score": 25,
    "emotion_score": 35,
    "sincerity_score": 25
  },
  "highlights": [
    "问题: xxx -> 回答: xxx",
    "问题: yyy -> 回答: yyy"
  ]
}`;

export async function POST(request: NextRequest) {
  try {
    const { identity, answers } = await request.json();

    if (!identity || !answers || !Array.isArray(answers)) {
      return NextResponse.json({ error: '缺少必要参数' }, { status: 400 });
    }

    // 构建用户输入
    const answersText = answers.map((a: Answer, index: number) =>
      `问题${index + 1}: ${a.question}\n回答: ${a.answer}\n字数: ${a.wordCount}\n${a.isSkipped ? '(跳过)' : ''}`
    ).join('\n\n');

    const userPrompt = `身份: ${identity}

用户的10个回答:
${answersText}

请评估情感浓度并给出分数。`;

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
        temperature: 0.7,
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`DeepSeek API error: ${response.status}`);
    }

    const data = await response.json();
    const aiContent = data.choices[0].message.content;

    // 解析AI返回的JSON
    let scoreResult: ScoreResult;
    try {
      const jsonMatch = aiContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        scoreResult = {
          total_score: Math.min(100, Math.max(70, parsed.total_score || 75)),
          score_details: parsed.score_details || {
            length_score: 25,
            emotion_score: 35,
            sincerity_score: 25,
          },
          highlights: parsed.highlights || [],
        };
      } else {
        throw new Error('无法解析JSON');
      }
    } catch (error) {
      console.error('解析评分结果失败:', error);
      // 降级方案:计算基础分数
      const avgLength = answers.reduce((sum: number, a: Answer) => sum + a.wordCount, 0) / answers.length;
      scoreResult = {
        total_score: avgLength > 30 ? 85 : avgLength > 20 ? 78 : 72,
        score_details: {
          length_score: 25,
          emotion_score: 35,
          sincerity_score: 20,
        },
        highlights: [],
      };
    }

    return NextResponse.json(scoreResult);

  } catch (error) {
    console.error('评分失败:', error);
    // 降级方案:返回默认分数
    return NextResponse.json({
      total_score: 75,
      score_details: {
        length_score: 25,
        emotion_score: 30,
        sincerity_score: 20,
      },
      highlights: [],
    });
  }
}
