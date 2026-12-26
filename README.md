# 鬼敲门 Ghost Knock
3D末日生存、身份鉴别与庇护所经营游戏。
核心体验：门外是未知的危险，门内是不断变化的人性。
## 开发指导
- [游戏玩法设计](docs/GAME_DESIGN.md)
- [技术架构与路线图](docs/ROADMAP.md)
当前阶段：V0.1 原型规划，尚未实现游戏代码。

### V0.2.13 第三批：Pages部署与生存策略
运行51945013281单测200通过、0失败，1500局模拟62胜（4.13%），browser查询时执行中。新增GitHub Pages部署工作流：main分支构建、测试、校验dist入口与模型、发布dist；GITHUB_PAGES=true时base=/ghost-knock/，本地保持根路径。仓库Settings → Pages → Source须选GitHub Actions，实际线上部署尚未验证。adaptive策略避免把发电人员调去农场，按可见士气安抚及资源枯竭时处理临界隔离居民。新策略待CI验证，不宣称胜率达标。