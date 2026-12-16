# M4 · favorite-collections（多收藏夹）

日期：2026-12-11
路由：`/favorites`
数据键：`favs.lists`（新）；`lightgame-favorites`（旧单列表，迁移后删除）

## 1. 目标与范围

在既有 FavoritesContext 上扩展多收藏夹：创建、重命名、删除、拖动/键盘排序、
收藏夹之间移动游戏、夹内排序。旧单列表数据自动迁移到默认收藏夹，数据无损。

不做：跨设备同步、收藏夹分享、嵌套收藏夹、服务端存储。

## 2. 数据结构

```ts
// favs.lists
interface FavoriteList {
  id: string;            // "default" 或 "list-<timestamp>[-n]"
  name: string;          // 去空格、最长 40
  gameIds: string[];     // 去重、保持用户顺序
  createdAt: number;
  updatedAt: number;
}
interface FavoriteListsState {
  version: 1;
  activeListId: string;
  lists: FavoriteList[]; // 最多 20 个；default 始终存在
}
```

默认收藏夹：`id="default"`、`name="My Favorites"`，不可删除，可重命名。
`favorites` 是所有收藏夹 `gameIds` 的有序并集（按收藏夹顺序、去重），
Header 计数、成就 `favoritesCount`、首页 `?favorites=true` 都使用这个并集。

## 3. 旧数据迁移

1. 读取 `favs.lists` 新状态；读取 `lightgame-favorites` 旧数组。
2. 新状态不存在/损坏：创建 default，把旧数组放入 default，写新键，**写成功后才删除旧键**。
3. 新状态存在但所有夹都为空、旧键仍有数据：把旧数据并入 default 后删除旧键。
4. 新状态已有数据：不合并旧键（避免用户已删除的收藏被“复活”），删除旧键。
5. 旧 `lightgame-favorites` 损坏/非数组：按空处理，不阻塞页面。

迁移验证：3 条旧收藏 → default 3 条；旧键为 `null`；首页 `?favorites=true` 仍显示 3 张卡。

## 4. 交互流程

1. Header 心形 / 移动菜单 / 底部 Favorites → `/favorites`。
2. 顶部显示收藏总数与收藏夹数；左栏创建/选择/重命名/删除/排序收藏夹。
3. 收藏夹项：拖拽手柄（HTML5 drag）、↑/↓ 键盘按钮、重命名、删除。
4. 右栏为当前收藏夹游戏列表；每行支持：
   - 打开游戏详情；
   - `Move to` 下拉切换到其它收藏夹；
   - 从当前夹移除；
   - 拖拽或 ↑/↓ 调整夹内顺序。
5. 删除非 default 收藏夹：夹内游戏全部并回 default（不丢数据），active 回 default。
6. 删除 default / 最后一个收藏夹：操作被拒绝并提示。
7. 空收藏夹显示 Browse 入口；页面同时保留旧扁平收藏视图链接 `/?favorites=true`。

## 5. 边界情况

- 收藏夹满 20 个：`createFavoriteList` 不再新增；名称重复自动追加 `(2)(3)…`。
- 空名称：回退 `Untitled list`；超长名称截断到 40。
- 收藏 id 为空/重复/非字符串：清洗时丢弃。
- `activeListId` 指向不存在的夹：回退第一个夹。
- localStorage 写失败：内存状态仍可用，下次加载回退上次成功状态。
- 同一游戏可存在于多个夹；并集去重，但夹内保留各自顺序。
- 图标/缩略图加载失败：隐藏图片露出占位图标，不产生未捕获异常。

## 6. 已知限制

- 触摸端没有原生 HTML5 drag；提供 ↑/↓ 按钮作为等价键盘/触摸排序方式。
- 删除 default 不允许；需求中的“删”由自建收藏夹覆盖，设计上保证迁移锚点永远存在。
- 收藏夹顺序/夹内顺序仅存本机，不走 URL。
- 旧 key 迁移后删除；设置中心导入旧备份时可恢复（M7 备份白名单包含旧键）。

## 7. 测试与验证

- `src/services/__tests__/favoriteLists.test.ts`：20 用例 / 70+ 断言。
- 覆盖：legacy 迁移/空状态修复/不复活已删收藏/损坏回退、创建/重名/上限、
  重命名、删除并回 default、default 与最后夹保护、列表排序、夹内排序、
  增删移动切换、并集去重、sanitize、save/load 往返。
- 浏览器冒烟：legacy 3 → default 3；创建 Co-op night → 移动 1 → 重命名 Co-op Crew
  → 上移 → 删除回 default 3；default 删除被拒；`/?favorites=true` 3 张卡；控制台 0 error、外网 0。
- 截图：`.scratch/shots/m4-favorites.png`、`.scratch/shots/m4-favorites-mobile.png`。
