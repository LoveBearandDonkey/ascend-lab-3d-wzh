# 昇腾集群 3D 交互实验室｜从超节点组网到芯片内部

**昇腾集群 3D 交互实验室**是一款面向开发者的可视化工具。打开浏览器，就能查看超节点的整柜布局，沿光纤追踪互联路径，抽出计算刀片，深入 NPU 内部观察计算单元和数据通路。

[进入 3D 实验室](https://mengchengtang.github.io/ascend-lab-3d/?v=44#950-256)　·　[直接拆解昇腾 950DT](https://mengchengtang.github.io/ascend-lab-3d/?v=44#950-256/npu)

![Atlas 950 SuperPoD 机柜全景](tour-images/01-overview.png)

*图 1　Atlas 950 SuperPoD 256 卡配置。中央为灵衢互联柜，两侧各有两台液冷计算柜。*

[技术资料与 17 组改动对照](docs/calibration.md)　·　[950 互联刀片的四口分组](docs/pic.md)

## 元件陈列馆｜按分类单独查看模型

点击实验室右上角的「陈列馆」，或直接打开 [gallery.html](gallery.html)。左侧目录按芯片、板卡、互联设备等分类，也可以搜索名称和型号。点击任一宫格，在大弹窗中旋转、缩放模型，配合功能说明和观察提示查看细节。试试展开昇腾 950DT 的封装结构，或卸下 NPU 计算刀片的冷板。

![3D 元件陈列馆的分类目录与模型宫格](tour-images/07-gallery.png)

本地使用时，请将 `gallery.html`、`gallery/` 和 `index.html` 放在同一目录。陈列馆使用实验室内置的模型，交互视图需要浏览器支持 WebGL 2。不支持时仍可浏览预览图和说明。

## 集群概览｜对比超节点配置

点击左上角的机型名称，可以在 Atlas 950 SuperPoD、Atlas 950 SuperPoD Flex、Atlas 850 等系列的 17 种配置间切换，其中 8192 卡为扩展示意。

以 128 卡的 Atlas 950 SuperPoD Flex 为例，[高密版](https://mengchengtang.github.io/ascend-lab-3d/?v=44#950-flex-128-2+1)采用 2 个计算柜和 1 个互联柜，[灵活版](https://mengchengtang.github.io/ascend-lab-3d/?v=44#950-flex-128-4+2)采用 4 个计算柜和 2 个互联柜。切换后可对比节点分布和柜顶布线。

## 链路查看｜沿光纤定位两端光口

选中柜顶光纤，系统会高亮整条路径，并显示两端的设备和端口编号。点击 A、B 标记可放大查看光口在面板上的位置。右侧同步显示链路速率、估算线长和模拟时延。

![柜间光纤路径与两端端口](tour-images/02-link.png)

*图 2　[查看这条光路](https://mengchengtang.github.io/ascend-lab-3d/?v=44#950-1024-16+2/split/R16-L1.04-P17)。橙线从计算柜 R16 的 L1.04 刀片 P17 端口连至互联柜 U01 的 S08 交换机 P121 端口。*

在 Atlas 850E 64 卡的「柜内总线」中选择上层 NPU 05 和 P2，点击橙线终点可定位前面板第 02 口。切到 768 卡时，节点经 ACC 电缆接入 Box B，再经光纤汇聚到 Box C。端口配对为教学示例。

## 设备拆解｜从整柜到单块刀片

拖动拆解滑杆，展开液冷计算柜。旋转视角，即可查看 CPU 和 NPU 计算刀片、灵衢互联刀片、供电模组及液冷管路的安装位置。

选中 NPU 计算刀片，依次点击「单独查看」「卸下冷板」，即可看到板上 NPU 的排列。点选一颗芯片，还能追踪它在柜内的互联路径。

![液冷计算柜分解视图](tour-images/03-cabinet.png)

*图 3　液冷计算柜拆解视图，左侧抽出的是 N06 计算刀片。*

## 芯片拆解｜从封装进入 AI Core

在[芯片拆解](https://mengchengtang.github.io/ascend-lab-3d/?v=44#950-256/npu)中可分层查看计算裸片、片上内存、中介层等封装部件。切换芯片规格和计算精度，右侧会同步显示单颗 NPU、计算刀片和整柜的理论峰值算力。

![昇腾 950DT 封装分层与算力面板](tour-images/04-package.png)

*图 4　昇腾 950DT 封装结构。点击任一部件，可以单独查看该层。*

进入[计算裸片（AI Die）](https://mengchengtang.github.io/ascend-lab-3d/?v=44#950-256/npu?layer=die&die=1&core=29)，点选任一 AI Core，就能放大查看 Cube 矩阵计算单元、Vector 向量计算单元和片上存储。选中具体模块，可查看其功能和数据流向。

AI Core 使用各裸片内的行列坐标。UB0、UB1 分别表示两个向量单元的本地存储（Unified Buffer）。链路视图里的 UB 指灵衢互联（Unified Bus）。

![AI Core 内部计算与存储单元](tour-images/05-core.png)

*图 5　[进入 AI Core](https://mengchengtang.github.io/ascend-lab-3d/?v=44#950-256/npu?layer=core&die=1&core=29)。橙框标出 Cube，右侧标明输入来自 L0A、L0B，计算结果写入 L0C。*

## 算子演示｜查看卡间通信和片上计算

**卡间通信**　支持 AllReduce、AllGather、AlltoAll 等算子。切换同节点、同柜跨节点和跨柜三种部署方式，可以逐轮查看数据经过的 NPU、光口和交换设备，并对照各段链路的带宽与理论传输时间。

**片上计算**　支持 MatMul、RMSNorm、[Attention](https://mengchengtang.github.io/ascend-lab-3d/?v=44#950-flex-128-4+2/operator/attention/node) 等算子。暂停动画并逐步播放，可观察数据装载、计算和写回分别用到了哪些硬件单元。

![Atlas 950 SuperPoD Flex 跨柜通信演示](tour-images/06-communication.png)

*图 6　[查看跨柜通信](https://mengchengtang.github.io/ascend-lab-3d/?v=44#950-flex-128-4+2/comm/alltoall/cross)。选中一对收发卡，左侧高亮连接路径，右侧按传输顺序列出所经端口。*

## 代码单步｜跟随一次算子调用

在「代码单步」中逐行前进，对照 Python API、算子与设备位置。切换到通信步骤，可查看分段传输量和理论时间。数据流用于讲解执行过程，时延与利用率均为模拟值。

**操作提示**　建议使用电脑浏览器。鼠标左键拖动旋转，右键拖动平移，滚轮缩放。讨论具体接线时，可通过「复制光路」分享链接，同事打开后即可定位到对应端口。

> 系统基于公开资料构建，用于架构学习和技术交流。设备结构和数据路径为示意，模拟指标及理论估算仅供参考。
