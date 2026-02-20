#!/bin/bash

# Supabase CLI 安装和配置脚本
# 这个脚本可以帮助获取 service_role_key

echo "=== Supabase 配置助手 ==="
echo ""
echo "请按照以下步骤手动获取 service_role_key："
echo ""
echo "1. 访问: https://supabase.com/dashboard → 选择你的项目 → Settings → API"
echo "2. 找到 'Project API keys' 部分"
echo "3. 找到 'service_role' key"
echo "4. 点击 'Show' 按钮"
echo "5. 复制完整的 key"
echo ""
echo "service_role_key 通常格式为："
echo "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...（很长的一段字符串）"
echo ""
echo "获取后，请将完整的 service_role_key 粘贴给我。"