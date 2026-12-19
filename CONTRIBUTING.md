# Contributing / 参与贡献

Thank you for helping make **Web Tools Collection** better for everyone!  
感谢你帮助 **Web Tools Collection** 变得更好！

---

## English

### Ways to Contribute
1. **Suggest a resource** via the [Submit a New Resource](https://github.com/kyanoboi/web-tools-collection/issues/new?template=submit-resource.yml) issue template.
2. **Report a broken or discontinued link** via the [Broken Link Report](https://github.com/kyanoboi/web-tools-collection/issues/new?template=broken-link.yml) issue template.
3. **Open a Pull Request** directly (recommended for fast merges!).

### How to Add a Resource via PR
1. Fork this repository and create a branch (e.g., `feat/add-my-tool`).
2. Add your entry to [`data/resources.json`](./data/resources.json) under the matching `cat` and `sub` category:
   ```json
   {
     "cat": "ai",
     "sub": "ai-apps",
     "name_en": "Tool Name",
     "name_zh": "工具名称",
     "url": "https://example.com/",
     "desc_en": "Concise one-line description of what it does and why it stands out.",
     "desc_zh": "简洁的一句话中文介绍，说明功能与亮点。",
     "tags": ["free", "web"],
     "featured": false
   }
   ```
3. Run the generator script to validate and rebuild `README.md`, `README_ZH.md`, and `docs/data.js`:
   ```bash
   python3 scripts/build.py
   ```
4. Commit your changes (`feat: add Tool Name`) and open a Pull Request.

### Quality Guidelines
- **Active & accessible**: No dead links, paywall-only landing pages, or spam/affiliate redirects.
- **No duplicates**: Check `data/resources.json` before submitting.
- **Bilingual**: Please provide both `desc_en` and `desc_zh` (if unsure, do your best and maintainers will polish it).
- **Available tags**: `oss`, `free`, `web`, `local`, `desktop`, `cli`, `zh`, `en`.

---

## 简体中文

### 参与方式
1. 通过 [推荐新资源模板](https://github.com/kyanoboi/web-tools-collection/issues/new?template=submit-resource.yml) 提交网站。
2. 通过 [失效链接反馈模板](https://github.com/kyanoboi/web-tools-collection/issues/new?template=broken-link.yml) 报告死链或停运项目。
3. 直接发起 **Pull Request**（最快合并！）。

### PR 添加步骤
1. Fork 本仓库并创建新分支（例如 `feat/add-my-tool`）。
2. 在 [`data/resources.json`](./data/resources.json) 中按对应分类（`cat` / `sub`）添加条目。
3. 运行生成脚本，自动校验并同步更新 `README.md`、`README_ZH.md` 和 `docs/data.js`：
   ```bash
   python3 scripts/build.py
   ```
4. 使用清晰的提交信息（如 `feat: add 工具名`）并提交 PR。

### 收录标准
- **可访问且有价值**：不收录失效链接、纯付费推广页、返利跳转或低质站。
- **避免重复**：提交前请先搜索确认 URL 未被收录。
- **双语友好**：尽量同时填写中英文描述（如不确定可尽力填写，维护者会协助润色）。
- **可用标签**：`oss`（开源）、`free`（免费）、`web`（网页）、`local`（本地/离线）、`desktop`（桌面端）、`cli`（命令行）、`zh`（中文）、`en`（英文）。
