# iFace for Android（React Native）

把 Web 版 iFace（Vite + React 19 的面试刷题 PWA）改造成可在 Android 手机上原生运行的应用。
工程完全独立于仓库根目录的 Web 项目，**没有修改任何 Web 端源码**。

- 技术栈：React Native 0.86.3（新架构 Fabric）+ TypeScript + React Navigation 7 + Zustand + AsyncStorage
- 题库：随包内置（`src/data/questions/`，29 个 JSON，约 2.4 MB），完全离线，无需服务端
- 数据：学习记录 / 笔记 / 重点题 / 偏好全部存在本机（AsyncStorage），不需要注册

## 已实现功能（核心刷题闭环）

| 模块 | 说明 |
| --- | --- |
| 概览 | 每日目标与连击、已掌握/待复习/未学习统计、每日推荐、按模块进度 |
| 题库 | 全部题目 + 模块筛选 + 搜索（题干/标签/模块）+ 难度/状态/重点题筛选 + 难度排序 |
| 练习 | 全部 / 只练未学 / 待复习 / 重点题 / 随机 20 题，可按模块与难度组合，题内上一题/下一题循环 |
| 题目详情 | 先作答再看答案；Markdown 渲染（标题、列表、引用、行内代码、代码块、加粗/斜体/链接）；掌握度标记；重点题标星；本地笔记；全屏看答案模式 |
| 我的 | 总体掌握度、各模块掌握度、笔记入口、重点题入口、设置入口 |
| 设置 | 浅色 / 深色 / 跟随系统、每日目标（5–50）、清空学习进度 |

与原 Web 版的规则保持一致的部分：

- 掌握度只用状态 `unlearned / mastered / review` 表达；「没掌握」进入待复习，次日到期
- 间隔复习间隔 `[7, 14, 30, 60]` 天（`src/logic/studyLogic.ts`，与 Web 端同一份实现）
- 每日推荐：先待复习（最久未复习优先），再未学习题（与 Web 端 `getDailyRecommendations` 一致）
- 连击（streak）、每日目标、主题偏好同样持久化

## 目录结构

```
mobile/
├── index.js                    # 入口，注册 IFace 组件
├── android/                    # 原生 Android 工程（包名 com.iface）
├── scripts/syncQuestions.mjs   # 从 ../public/questions 同步题库 JSON
└── src/
    ├── App.tsx                 # 根组件：初始化 store、主题、导航
    ├── navigation/             # 底部 Tab + Stack
    ├── screens/                # Home / Bank / Practice / Question / Me / Settings / Notes / Starred
    ├── ui/                     # 设计 token 驱动的组件库（Button/Card/Tag/Progress…）、图标、Markdown
    ├── store/useAppStore.ts    # Zustand store：题库、学习记录、笔记、重点题、偏好（AsyncStorage 持久化）
    ├── logic/                  # 纯逻辑（可单测）：studyLogic / practice / questions / markdown / date / moduleHue
    ├── lib/                    # storage、题目 schema 校验
    ├── data/                   # 题库 catalog（Metro 静态 require）+ 题目 JSON
    └── theme/tokens.ts         # 与 Web 端 tokens.css 对应的浅色/深色配色
```

## 环境要求

- Node.js ≥ 22.11（本机验证版本 24）
- JDK 17（Android Gradle Plugin 要求）
- Android SDK：compileSdk / targetSdk 36、build-tools 36.0.0、NDK 27.1.12297006
- 可选：Android Studio 或 `ANDROID_HOME` 指向 SDK

```bash
# 安装依赖（package-lock.json 不入库：本机 npm 走公司镜像，锁文件地址不适合公开使用）
npm install

# 同步题库（Web 端 public/questions 有更新时执行）
npm run sync:questions
```

## 开发调试

```bash
npm start                      # 启动 Metro
npm run android                # 构建 debug 包并装到已连接的设备/模拟器

npm run typecheck              # tsc --noEmit
npm test                       # Jest 单测（logic/* + schema + App 冒烟测试）
```

## 打包 APK

```bash
cd android
./gradlew assembleDebug        # 产物：android/app/build/outputs/apk/debug/app-debug.apk
./gradlew assembleRelease      # 产物：.../apk/release/app-release.apk（默认沿用 debug 签名，发布前请换自己的 keystore）
```

命令行直接构建时，用 `ANDROID_HOME` 指定 SDK、`JAVA_HOME` 指向 JDK 17，例如：

```bash
export JAVA_HOME=$(/usr/libexec/java_home -v 17)
export ANDROID_HOME=$HOME/Library/Android/sdk
cd android && ./gradlew assembleDebug
```

> **release 包**：JS bundle 由 Gradle 自动打进 APK，装好后不依赖 Metro 直接可用。
> **debug 包**：为了支持热更新，debug 版会优先从 Metro 加载 JS，需要先 `npm start`；
> 不想开 Metro 时用 release 包即可。

安装到手机：

```bash
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

## 与 Web 版的关系

- `src/logic/` 下的 `studyLogic.ts`、`date.ts`、`moduleHue.ts` 直接来自 Web 仓库（只把 `@/lib/date` 改成相对路径），
  两边共用同一份纯逻辑和同一套单元测试。
- Web 端用 IndexedDB + localStorage；Android 端等价替换为 AsyncStorage（一个 JSON 文档 + 几个偏好 key），
  题库数据模型与字段完全一致，后续做备份导入导出可以直接复用 Web 端的备份格式。
- 题目校验规则（`src/lib/schema.ts`）与 Web 端 `src/data/schema.ts` 一致。之所以不复用 zod：
  Metro 打包 zod v4 的 ESM 源码会因 `export * as ns` 语法报错，所以用等价的最小实现替代。

## 后续可继续迁移的功能

AI 教练（拆题/评分/追问）、模拟面试、JD 匹配、GitHub Gist 同步、自定义题库导入（JSON / Markdown / PDF）
尚未迁移。它们共同依赖两点：

1. **网络与流式输出**：`fetch` + SSE 在 RN 里可用，建议新增 `src/lib/aiClient.ts`，沿用 Web 端的 OpenAI 兼容协议（Base URL + API Key + model）。
2. **文件导入/导出**：需要引入 `@react-native-documents/picker`（选文件）与 `react-native-share`（导出备份）；
   解析 Markdown 题目的逻辑可以从 Web 端 `src/lib/markdownQuestions.ts` 直接搬过来（纯字符串处理，无 DOM 依赖）。
