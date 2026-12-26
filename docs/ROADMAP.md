# 技术架构与开发路线
## 技术选型
Three.js、TypeScript、React、Vite、Zustand、GLTF/GLB与程序化建模、动态光影与雾效、Web Audio API、IndexedDB、Vitest、Playwright、GitHub。计划使用 GitHub Pages（私有仓库的部署资格待确认）。PC浏览器及手机横屏。
## 3D场景
可旋转缩放的剖面建筑，点击房间、拖动分配人员、NPC自主移动、污染视觉效果；第一人称门前观察，3D来访者呼吸眨眼表情动作；隔离净化场景具备灯光闪烁、墙壁异变、影子异常、监控失真及环境音。
## V0.1
实现真实3D场景、视角切换、基础人物动作、随机来访、隐藏身份、检测、收留拒绝隔离、房间分配升级、污染传播、治疗净化驱逐、资源奖励、随机与连锁事件、昼夜、自动存档、15天生存目标。
## 版本路线
- V0.1：3D基础场景与核心闭环
- V0.2：人物模型、动画、自主行为
- V0.3：身份鉴别与动态对话
- V0.4：污染传播与净化
- V0.5：建筑扩建与经营
- V0.6：关系与故事
- V0.7：诡异规则与连锁事件
- V0.8：Roguelike随机生成
- V0.9：恐怖氛围、音效、光影、性能
- V1.0：完整可玩版本
## 项目结构
src/engine, scenes, characters, systems/{visitor,identity,shelter,pollution,purification,resources,events,time}, ai, ui, data, store；public/{models,textures,audio}；tests；docs；.github/workflows。
## 验收原则
核心规则与渲染解耦；验证收留、污染传播、净化、驱逐、资源结算及存档恢复；隐藏身份不得直接暴露在普通玩家界面；随机事件可用固定种子复现。每个版本记录实现范围与测试结果。以上为开发目标，不代表已经实现。