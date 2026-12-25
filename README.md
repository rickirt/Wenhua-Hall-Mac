# 文华殿 · Wenhua Hall

这个app是针对搞科研很难获得正反馈的问题设计的，联动ChatGPT，让它自动记录科研过程中解决的各种微小问题，以及积累有在勤奋工作的时间证据，这样下次再想说自己“搞得很烂”“什么都没做出来”“一事无成”就要谨慎被打脸了哦～

在文华殿内，桌面宠物大橘猫负责陪伴和输出肯定语；每学30分钟或者解决一个问题，计入一件文物藏品，可以在殿内陈设。并且计时和存档由ChatGPT操作app进行输入，不需要手动录入。不过，不在ChatGPT上执行的任务就要手动录入了。


**macOS 13+ · Apple 芯片与 Intel · 本地存档 · 可选 ChatGPT 联动**

[下载 Mac 完整版 2.3](https://github.com/rickirt/Wenhua-Hall-Mac/releases/download/v2.3/Wenhua-Hall-Mac-2.3.zip)　·　[校验文件](https://github.com/rickirt/Wenhua-Hall-Mac/releases/download/v2.3/Wenhua-Hall-Mac-2.3.sha256)　·　[使用说明](GUIDE.txt)

![文华殿春庭](Resources/garden.png)

## 在这里做一次研读

1. 解压发行包，把「文华殿」移入「应用程序」。打开研读页，选择阅读、听辨、思考、写作、核查或讨论，开始计时。
2. 结束时核对时间，扣除中途离开的部分。短时段可以分次积累，每满半小时获得藏品，每满一小时再得一锭金子。
3. 逛逛百宝阁，旋转查看 100 件中国藏品和 16 件世界藏品。挑一件已解锁的藏品放进殿内，也可以随时收起。
4. 点击研读页的官阶簿查看经验和金库。每日首次进入得一锭金子。每个有效的 ChatGPT 代记任务得 1 点经验，同一问题的多轮推敲合并计算。
5. 想有人陪着就显示桌面橘猫大橘。连续研读每满 10 分钟，它会从 112 句鼓励里选一句，15 秒后收起。安静模式可关闭主动气泡。

| 殿前 | 书案 |
| --- | --- |
| ![殿前](Resources/hall.png) | ![书案](Resources/study.png) |

## 安装与数据

请在 Releases 中选择 `Wenhua-Hall-Mac-2.3.zip`。GitHub 自动提供的 Source code 压缩包用于开发。发行包内附运行环境，无需另装 Python。此版仅作本机签名，尚未经过 Apple Developer ID 签名和公证，macOS 可能阻止打开。请核实来源，不要关闭系统安全保护。

独立使用无需填写 API 密钥。记录和备份位于当前 macOS 用户的 `~/Library/Application Support/文华殿`。同一个系统用户会复用本机已有存档。分享时请使用发行包，避免附带自己的存档或备份。

ChatGPT 联动是可选功能，需要支持本机 MCP 的客户端。按[连接说明](GUIDE.txt)绑定自己的账号，在目标对话明确发出「启动文华殿」才会开始聊天计时。连续 10 分钟没有收到续时信号会暂停，待确认的时间不会自动结算。工具调用传入的内容及读取到的记录可能进入该对话。请只授权需要的操作。

## 代码导览

| 位置 | 用途 |
| --- | --- |
| [Native](Native) | AppKit 窗口、菜单栏、桌面猫咪、WebKit 交互和本地运行环境入口 |
| [Resources/service.py](Resources/service.py) | 本机计时、聊天会话、任务去重与提醒 |
| [Resources/store.py](Resources/store.py) | SQLite 事务、时段防重叠、备份恢复和奖励计算 |
| [Resources/bridge.py](Resources/bridge.py) | 基于标准输入输出的 MCP 联动 |
| [Resources/ui.js](Resources/ui.js) · [Resources/scene.js](Resources/scene.js) | 界面、官阶簿与 Three.js 三维展陈 |

## 从源码构建

在装有 Xcode Command Line Tools 的 Mac 上准备 Python 3.9 或更高版本，下载 [Python 3.13.17 universal2 安装包](https://www.python.org/ftp/python/3.13.17/python-3.13.17-macos11.pkg)。构建脚本会校验安装包的 SHA-256，在本地展开并打包所需文件。测试中的界面逻辑检查还需要 Node.js。

```sh
python3 -B tests/ranks.py Resources
node tests/ranks.js Resources
python3 -B build.py ~/Downloads/python-3.13.17-macos11.pkg
codesign --verify --deep --strict --all-architectures build/文华殿.app
```

构建产物在 `build/文华殿.app`。测试使用临时数据目录。构建不会覆盖已安装的应用。

## 资料与致谢

藏品出处见[馆藏目录](Resources/art.js)和应用内的馆藏链接。展品模型为学习用三维示意，比例、纹样和陈设经过调整。部分材质取自大都会艺术博物馆开放获取藏品图。参见 [Three.js 许可](Resources/LICENSE.txt) 和 [Python 许可](Resources/PYTHON-LICENSE.txt)。
