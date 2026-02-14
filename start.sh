#!/bin/bash

echo "💕 情人节深度关系洞察 - 快速启动"
echo "================================"
echo ""

# 检查是否在项目目录
if [ ! -f "package.json" ]; then
    echo "❌ 错误: 请在项目根目录运行此脚本"
    exit 1
fi

# 检查node_modules
if [ ! -d "node_modules" ]; then
    echo "📦 首次运行,正在安装依赖..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ 依赖安装失败,请尝试手动运行: npm install"
        exit 1
    fi
fi

echo "✅ 依赖检查完成"
echo ""
echo "🚀 启动开发服务器..."
echo "   访问地址: http://localhost:3000"
echo "   测试页面: 在浏览器打开 ../test-valentine.html"
echo ""
npm run dev
