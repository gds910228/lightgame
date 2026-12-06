# Numa Grid Workshop · 独立求解器评审 v1

日期：2026-12-04。范围：solver、最终 levels、share、generator、verify。结论：APPROVED，无 Critical/Important/Minor 遗留。

## 全量复核

- 最终 levels 在评审期间重新生成；已丢弃早期产物并针对最终文件重跑。
- 100/100 区域连通、单位/分区与解答合法、穷尽唯一，求解器与内置解答完全一致。
- 分布保持 20 个 4×4、30 个 6×6、50 个 9×9，block/jigsaw 各半；最终最大 562 节点（不是早期 19）。
- 100 条 generation 元数据的 seed、目标提示数、候选池、实际提示数、最新节点和选择分数一致。挖洞始终维持穷尽唯一，选择分数不代替求解。

## 边界与分享

- 空 4×4 可找到两解并正确报告 unique:false、cap-bounded；maxSolutions1 不伪称穷尽唯一。
- 空盘 1 节点返回 capped/exhausted:false/unknown:true；合法但不可满足题返回 count0、exhausted:true、unknown:false。
- 非法尺寸 5、非连通等面积区域均被拒绝；6×6 两种宫方向正确。
- 100/100 分享 encode→decode→encode 一致，保留 regions/givens/solution；旧校验和的载荷篡改、重算校验和的未知字段及非 canonical JSON 均被拒绝。
- 导入检查连通性与完整解答一致性。

节点只作为搜索测量，不作为人类难度宣称。评审未修改文件。
