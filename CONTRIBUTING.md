# 贡献指南

感谢你对天命 AI 项目的关注！

## 如何贡献

1. **Fork** 本仓库
2. 创建特性分支：`git checkout -b feature/your-feature`
3. 提交更改：`git commit -m 'feat: 添加某功能'`
4. 推送到分支：`git push origin feature/your-feature`
5. 提交 **Pull Request**

## 提交规范

建议使用 [Conventional Commits](https://www.conventionalcommits.org/)：

- `feat:` 新功能
- `fix:` 修复
- `docs:` 文档
- `style:` 格式（不影响代码逻辑）
- `refactor:` 重构
- `chore:` 构建/工具

## 开发环境

```bash
npm install
cp .env.example .env.local
# 编辑 .env.local 填写必要配置
npm run dev
```

## 代码规范

- 运行 `npm run lint` 确保无 ESLint 错误
- 保持与现有代码风格一致
