# 最美证件照

一款基于 AI 技术的智能证件照制作工具，让用户只需一部手机/电脑，3 分钟内就能生成专业级证件照。

## 项目简介

最美证件照通过 AI 技术，解决用户制作证件照时遇到的照相馆费时费钱、自拍规格难达标等痛点。支持多种证件照尺寸、智能抠图、背景更换、一键导出等功能。

## 项目文档

| 文档 | 路径 | 说明 |
|------|------|------|
| 产品需求文档 | [docs/requirements.md](docs/requirements.md) | 产品需求、功能清单、用户流程 |
| 技术方案文档 | [docs/technical-design.md](docs/technical-design.md) | 技术选型、架构设计、实现方案 |
| 开发规范文档 | [docs/development-spec.md](docs/development-spec.md) | 代码规范、开发流程、目录规范 |
| 开发日志 | [dev-log.md](dev-log.md) | 每日开发进展、待办事项 |

## 技术栈

- **框架**: uni-app 3.x + Vue 3.x
- **构建工具**: Vite 5.x
- **开发语言**: JavaScript (ES6+)
- **样式**: SCSS / CSS3
- **图片处理**: Canvas API

## 项目结构

```
traecode/
├── docs/                    # 项目文档目录
│   ├── requirements.md      # 需求文档
│   ├── technical-design.md  # 技术方案
│   └── development-spec.md  # 开发规范
├── src/                     # 源代码目录（uni-app 项目）
│   ├── pages/               # 页面文件
│   ├── components/          # 公共组件
│   ├── static/              # 静态资源
│   ├── utils/               # 工具函数
│   ├── data/                # 数据配置
│   ├── App.vue              # 应用入口
│   └── main.js              # 主入口文件
├── dev-log.md               # 开发日志
└── README.md                # 项目说明（本文件）
```

## 开发阶段

### 第一阶段（MVP）- 进行中
- 尺寸选择模块
- 图片上传模块
- AI 处理模块（模拟版）
- 背景更换模块
- 预览调整模块
- 导出保存模块

### 第二阶段（规划中）
- 美颜优化功能
- 服装更换功能
- 排版打印功能
- 用户系统
- 微信小程序端

## 快速开始

（待项目初始化后补充）

## 开发规范

请参阅 [开发规范文档](docs/development-spec.md)。
