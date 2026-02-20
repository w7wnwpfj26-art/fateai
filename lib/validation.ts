/**
 * Zod Schema 定义 - 类型安全的数据验证
 * 用于 API 请求/响应验证
 */

import { z } from "zod"

// ============ 通用 Schema ============

export const PaginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
})

export const IdSchema = z.object({
  id: z.string().uuid("无效的 ID 格式"),
})

// ============ 用户相关 Schema ============

export const UserCreateSchema = z.object({
  name: z.string().min(1, "姓名不能为空").max(100),
  email: z.string().email("邮箱格式不正确"),
  level: z.enum(["VIP", "普通"]).default("普通"),
  coins: z.number().int().nonnegative().default(0),
})

export const UserUpdateSchema = UserCreateSchema.partial().extend({
  status: z.enum(["正常", "冻结"]).optional(),
})

export const UserQuerySchema = PaginationSchema.extend({
  search: z.string().optional(),
  level: z.enum(["VIP", "普通"]).optional(),
  status: z.enum(["正常", "冻结"]).optional(),
})

// ============ 订单相关 Schema ============

export const OrderCreateSchema = z.object({
  user_id: z.string().uuid(),
  product_id: z.string().uuid(),
  amount: z.number().positive("金额必须大于0"),
  payment_method: z.enum(["alipay", "wechat", "card"]).optional(),
})

export const OrderUpdateSchema = z.object({
  status: z.enum(["已完成", "待支付", "失败"]),
})

export const OrderQuerySchema = PaginationSchema.extend({
  status: z.enum(["已完成", "待支付", "失败"]).optional(),
  user_id: z.string().uuid().optional(),
})

// ============ 产品相关 Schema ============

export const ProductCreateSchema = z.object({
  name: z.string().min(1, "产品名称不能为空").max(100),
  description: z.string().optional(),
  price: z.number().positive("价格必须大于0"),
  original_price: z.number().positive().optional(),
  coins: z.number().int().min(0, "灵值不能为负数"),
  duration_days: z.number().int().positive().optional(),
  features: z.record(z.string(), z.any()).optional(),
  is_featured: z.boolean().default(false),
  sort_order: z.number().int().nonnegative().default(0),
})

export const ProductUpdateSchema = ProductCreateSchema.partial().extend({
  is_active: z.boolean().optional(),
})

export const ProductQuerySchema = PaginationSchema.extend({
  active: z.coerce.boolean().optional(),
  featured: z.coerce.boolean().optional(),
})

// ============ 帖子相关 Schema ============

export const PostCreateSchema = z.object({
  user_id: z.string().uuid(),
  title: z.string().min(1, "标题不能为空").max(255),
  content: z.string().min(1, "内容不能为空"),
})

export const PostUpdateSchema = z.object({
  status: z.enum(["待审", "已发布", "已驳回"]),
  reject_reason: z.string().optional(),
})

export const PostQuerySchema = PaginationSchema.extend({
  status: z.enum(["待审", "已发布", "已驳回"]).default("待审"),
})

// ============ 灵值相关 Schema ============

export const CoinLogCreateSchema = z.object({
  user_id: z.string().uuid(),
  change: z.number().int().refine((val) => val !== 0, {
    message: "变动值不能为0",
  }),
  reason: z.string().min(1, "原因不能为空").max(255),
})

export const CoinLogQuerySchema = PaginationSchema.extend({
  user_id: z.string().uuid().optional(),
  start_date: z.string().datetime().optional(),
  end_date: z.string().datetime().optional(),
})

// ============ 管理员相关 Schema ============

export const AdminLoginSchema = z.object({
  username: z.string().min(1, "用户名不能为空"),
  password: z.string().min(6, "密码至少6位"),
})

export const AdminLogQuerySchema = PaginationSchema.extend({
  action: z.string().optional(),
  resource_type: z.string().optional(),
  admin_id: z.string().optional(),
  start_date: z.string().datetime().optional(),
  end_date: z.string().datetime().optional(),
})

// ============ AI 相关 Schema ============

export const AIRequestSchema = z.object({
  type: z.enum(["liuyao", "tarot", "dream", "qimen", "bazi", "relations"]),
  model: z.enum(["openai", "deepseek", "claude"]).optional(),
  prompt: z.string().min(1, "问题不能为空").max(2000),
  context: z.record(z.string(), z.any()).optional(),
})

// ============ 设置相关 Schema ============

export const SettingsUpdateSchema = z.object({
  settings: z.record(z.string(), z.any()),
})

// ============ 工具函数 ============

/**
 * 验证请求 body
 */
export async function validateBody<T extends z.ZodTypeAny>(
  request: Request,
  schema: T
): Promise<z.infer<T>> {
  const body = await request.json()
  return schema.parse(body)
}

/**
 * 验证 URL 查询参数
 */
export function validateQuery<T extends z.ZodTypeAny>(
  searchParams: URLSearchParams,
  schema: T
): z.infer<T> {
  const params = Object.fromEntries(searchParams.entries())
  return schema.parse(params)
}

/**
 * 验证路由参数
 */
export function validateParams<T extends z.ZodTypeAny>(
  params: any,
  schema: T
): z.infer<T> {
  return schema.parse(params)
}

// ============ TypeScript 类型导出 ============

export type UserCreate = z.infer<typeof UserCreateSchema>
export type UserUpdate = z.infer<typeof UserUpdateSchema>
export type UserQuery = z.infer<typeof UserQuerySchema>

export type OrderCreate = z.infer<typeof OrderCreateSchema>
export type OrderUpdate = z.infer<typeof OrderUpdateSchema>
export type OrderQuery = z.infer<typeof OrderQuerySchema>

export type ProductCreate = z.infer<typeof ProductCreateSchema>
export type ProductUpdate = z.infer<typeof ProductUpdateSchema>
export type ProductQuery = z.infer<typeof ProductQuerySchema>

export type PostCreate = z.infer<typeof PostCreateSchema>
export type PostUpdate = z.infer<typeof PostUpdateSchema>
export type PostQuery = z.infer<typeof PostQuerySchema>

export type CoinLogCreate = z.infer<typeof CoinLogCreateSchema>
export type CoinLogQuery = z.infer<typeof CoinLogQuerySchema>

export type AdminLogin = z.infer<typeof AdminLoginSchema>
export type AdminLogQuery = z.infer<typeof AdminLogQuerySchema>

export type AIRequest = z.infer<typeof AIRequestSchema>
export type SettingsUpdate = z.infer<typeof SettingsUpdateSchema>
