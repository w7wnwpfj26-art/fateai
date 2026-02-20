# 安全说明

本仓库为开源项目，请勿提交任何敏感信息。

## 敏感信息清单

以下文件/内容**严禁**提交到版本库：

- `.env`、`.env.local` 及所有 `.env*.local` 文件
- API 密钥（OpenAI、DeepSeek、Anthropic、Aiberm 等）
- Supabase 的 `service_role` key（拥有完整权限）
- 管理后台密码 `ADMIN_PASSWORD`
- 管理后台会话 token `ADMIN_SESSION_TOKEN`
- 支付相关密钥（微信、支付宝等）

## 部署前检查

1. **复制环境变量模板**：`cp .env.example .env.local`
2. **填写真实配置**：仅在本机 `.env.local` 中填写，不要提交
3. **修改默认值**：
   - `ADMIN_PASSWORD`：使用强密码
   - `ADMIN_SESSION_TOKEN`：使用随机字符串（如 `openssl rand -hex 32`）
4. **Supabase**：在 [Supabase Dashboard](https://supabase.com/dashboard) 创建自己的项目，获取 URL 和 key

## 若已误提交敏感信息

1. 立即在对应平台（OpenAI、Supabase 等）**撤销/重做**所有相关密钥
2. 使用 `git filter-branch` 或 [BFG Repo-Cleaner](https://rsc.io/bfg) 从历史中移除敏感文件
3. 强制推送并通知所有协作者重新克隆

## 报告安全问题

如发现安全问题，请通过 Issue 或私下联系维护者报告。
