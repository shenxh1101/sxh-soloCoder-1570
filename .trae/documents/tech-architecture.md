## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端应用 (React + Vite)"
        A["UI 组件层"] --> B["状态管理层 (Zustand)"]
        B --> C["数据访问层"]
    end
    
    subgraph "数据存储"
        D["LocalStorage (持久化)"]
        E["Mock 数据"]
    end
    
    C --> D
    C --> E
    
    subgraph "UI 组件"
        F["今日概览"]
        G["预约管理"]
        H["服务工单"]
        I["客户档案"]
        J["统计分析"]
        K["基础设置"]
    end
    
    A --> F
    A --> G
    A --> H
    A --> I
    A --> J
    A --> K
```

## 2. 技术描述

- **前端框架**: React 18 + TypeScript
- **构建工具**: Vite 5
- **样式方案**: TailwindCSS 3
- **状态管理**: Zustand (轻量级状态管理)
- **路由**: React Router v6
- **图表库**: Recharts (React 图表组件库)
- **图标**: Lucide React (线性图标库)
- **数据持久化**: LocalStorage (前端存储，无需后端)
- **日期处理**: date-fns (轻量级日期工具库)

## 3. 路由定义

| 路由路径 | 页面名称 | 说明 |
|----------|----------|------|
| `/` | 今日概览 | 默认首页，展示今日工单统计和时间轴 |
| `/appointments` | 预约管理 | 预约列表、新建预约、日期筛选 |
| `/appointments/:id` | 工单详情 | 单个工单的详细信息和状态操作 |
| `/customers` | 客户档案 | 客户列表、搜索筛选 |
| `/customers/:id` | 客户详情 | 客户信息和历史服务记录 |
| `/statistics` | 统计分析 | 各类统计图表和排行 |
| `/settings` | 基础设置 | 家电管理、师傅管理 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    CUSTOMER ||--o{ APPOINTMENT : "has"
    TECHNICIAN ||--o{ APPOINTMENT : "assigned to"
    APPLIANCE ||--o{ APPOINTMENT : "service type"
    APPOINTMENT ||--o| SERVICE_RECORD : "generates"
    
    CUSTOMER {
        string id PK
        string name
        string phone
        string address
        string district
        datetime createdAt
        datetime updatedAt
    }
    
    TECHNICIAN {
        string id PK
        string name
        string phone
        string avatar
        date hireDate
        boolean isActive
    }
    
    APPLIANCE {
        string id PK
        string name
        string icon
        number price
        string unit
        boolean isActive
    }
    
    APPOINTMENT {
        string id PK
        string customerId FK
        string applianceId FK
        string technicianId FK
        date appointmentDate
        string timeSlot
        string status
        string notes
        datetime createdAt
        datetime updatedAt
    }
    
    SERVICE_RECORD {
        string id PK
        string appointmentId FK
        datetime departTime
        datetime start_time
        datetime endTime
        number durationMinutes
        string evaluationText
        string evaluationRating
        number actualPrice
    }
```

### 4.2 预约状态枚举

- `pending` - 待出发（已预约，未出发）
- `departed` - 已出发（师傅已出发）
- `in_progress` - 进行中（正在服务）
- `completed` - 已完成（服务结束）
- `cancelled` - 已取消

### 4.3 评价等级枚举

- `good` - 好评
- `neutral` - 中评
- `bad` - 差评

### 4.4 初始数据

**家电类型（4种）**:
1. 油烟机 - ¥158/台
2. 空调 - ¥128/台
3. 洗衣机 - ¥98/台
4. 冰箱 - ¥118/台

**师傅（2位）**:
1. 张师傅
2. 李师傅

## 5. 状态管理设计

### 5.1 Store 划分

| Store 名称 | 职责 |
|-----------|------|
| useApplianceStore | 家电类型数据管理 |
| useTechnicianStore | 师傅数据管理 |
| useCustomerStore | 客户数据管理 |
| useAppointmentStore | 预约/工单数据管理 |
| useUiStore | UI 状态管理（侧边栏、弹窗等） |

### 5.2 数据流

1. 组件通过 hook 访问 store 状态
2. 组件调用 store 的 action 修改状态
3. store 状态变更后自动同步到 LocalStorage
4. 页面加载时从 LocalStorage 恢复数据
5. 无数据时使用 mock 数据初始化

## 6. 项目目录结构

```
src/
├── components/          # 通用组件
│   ├── Layout/         # 布局组件（侧边栏、顶部导航）
│   ├── Card/           # 卡片组件
│   ├── Button/         # 按钮组件
│   ├── Modal/          # 弹窗组件
│   ├── StatusBadge/    # 状态标签组件
│   └── Timeline/       # 时间轴组件
├── pages/              # 页面组件
│   ├── Dashboard/      # 今日概览
│   ├── Appointments/   # 预约管理
│   ├── Customers/      # 客户档案
│   ├── Statistics/     # 统计分析
│   └── Settings/       # 基础设置
├── store/              # 状态管理
│   ├── applianceStore.ts
│   ├── technicianStore.ts
│   ├── customerStore.ts
│   └── appointmentStore.ts
├── types/              # TypeScript 类型定义
│   └── index.ts
├── utils/              # 工具函数
│   ├── date.ts
│   ├── storage.ts
│   └── mock.ts
├── App.tsx
├── main.tsx
└── index.css
```

## 7. 核心功能实现思路

### 7.1 时段冲突检测
- 每个预约占用一个时段（如 09:00-10:00）
- 新建预约时，查询同一师傅同一日期同一时段是否已有预约
- 如有冲突，给出提示并禁止提交

### 7.2 服务时长计算
- 记录 `startTime` 和 `endTime` 两个时间戳
- 服务完成后自动计算 `endTime - startTime`，转换为分钟数
- 展示时格式化为 "X小时Y分钟"

### 7.3 统计分析
- 家电类型统计：按 `applianceId` 分组统计已完成工单数量
- 小区统计：从客户地址中提取小区名称分组统计
- 师傅排行：按 `technicianId` 分组，统计好评数、完成订单数
- 收入趋势：按月份分组统计已完成工单的金额总和

### 7.4 数据持久化
- 使用 Zustand 的 persist middleware
- 存储 key: `appliance-cleaning-data`
- 数据变更后自动写入 LocalStorage
- 应用启动时自动读取恢复
