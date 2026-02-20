"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Loader2, 
  Save,
  RefreshCw,
  Settings,
  Bot,
  Shield,
  Bell,
  CreditCard,
  Cpu,
  Globe
} from "lucide-react"
import { toast } from "sonner"

interface SystemSettings {
  ai_providers: {
    providers: string[]
    default_model: string
  }
  environment: {
    mode: string
    debug: boolean
  }
  admin_enabled: {
    enabled: boolean
  }
  notification_settings: {
    email_enabled: boolean
    sms_enabled: boolean
    push_enabled: boolean
  }
  payment_settings: {
    wechat_enabled: boolean
    alipay_enabled: boolean
    stripe_enabled: boolean
  }
  security_settings: {
    session_timeout: number
    max_login_attempts: number
    ip_whitelist_enabled: boolean
  }
  ai_model_settings: {
    max_tokens: number
    temperature: number
    rate_limit: number
  }
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SystemSettings | null>(null)
  const [originalSettings, setOriginalSettings] = useState<SystemSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch("/api/admin/settings")
        if (!res.ok) throw new Error("获取设置失败")
        const data = await res.json()
        setSettings(data.settings)
        setOriginalSettings(data.settings)
      } catch (error) {
        console.error(error)
        toast.error("加载设置失败")
      } finally {
        setLoading(false)
      }
    }

    fetchSettings()
  }, [])

  const handleSave = async () => {
    if (!settings) return

    setSaving(true)
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      })

      if (!res.ok) {
        throw new Error("保存失败")
      }

      const data = await res.json()
      toast.success(data.message)
      setOriginalSettings(settings)
    } catch (error) {
      console.error(error)
      toast.error("保存失败")
    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    if (originalSettings) {
      setSettings(originalSettings)
      toast.info("已重置为原始设置")
    }
  }

  const updateSetting = (category: keyof SystemSettings, field: string, value: any) => {
    if (!settings) return
    
    setSettings({
      ...settings,
      [category]: {
        ...settings[category],
        [field]: value,
      },
    })
  }

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!settings) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-destructive">加载失败</p>
      </div>
    )
  }

  const hasChanges = JSON.stringify(settings) !== JSON.stringify(originalSettings)

  return (
    <div className="space-y-6">
      {/* 头部操作栏 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">系统设置</h1>
          <p className="text-sm text-muted-foreground">配置系统运行参数和功能开关</p>
        </div>

        <div className="flex items-center gap-2">
          {hasChanges && (
            <Button variant="outline" onClick={handleReset}>
              <RefreshCw className="h-4 w-4 mr-2" />
              重置
            </Button>
          )}
          <Button onClick={handleSave} disabled={!hasChanges || saving}>
            {saving ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            保存更改
          </Button>
        </div>
      </div>

      {/* 设置分类 */}
      <Tabs defaultValue="basic" className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="basic">基础</TabsTrigger>
          <TabsTrigger value="ai">AI模型</TabsTrigger>
          <TabsTrigger value="notification">通知</TabsTrigger>
          <TabsTrigger value="payment">支付</TabsTrigger>
          <TabsTrigger value="security">安全</TabsTrigger>
          <TabsTrigger value="advanced">高级</TabsTrigger>
        </TabsList>

        <TabsContent value="basic">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  环境配置
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>运行模式</Label>
                  <select 
                    className="w-full mt-1 p-2 border rounded-md"
                    value={settings.environment.mode}
                    onChange={(e) => updateSetting('environment', 'mode', e.target.value)}
                  >
                    <option value="development">开发环境</option>
                    <option value="staging">测试环境</option>
                    <option value="production">生产环境</option>
                  </select>
                </div>
                <div className="flex items-center justify-between">
                  <Label>调试模式</Label>
                  <Switch
                    checked={settings.environment.debug}
                    onCheckedChange={(checked) => updateSetting('environment', 'debug', checked)}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label>管理后台启用</Label>
                  <Switch
                    checked={settings.admin_enabled.enabled}
                    onCheckedChange={(checked) => updateSetting('admin_enabled', 'enabled', checked)}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bot className="h-5 w-5" />
                  AI服务配置
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>默认模型</Label>
                  <Input
                    value={settings.ai_providers.default_model}
                    onChange={(e) => updateSetting('ai_providers', 'default_model', e.target.value)}
                    placeholder="gpt-3.5-turbo"
                  />
                </div>
                <div>
                  <Label>可用的AI供应商</Label>
                  <Textarea
                    value={settings.ai_providers.providers.join(', ')}
                    onChange={(e) => updateSetting('ai_providers', 'providers', e.target.value.split(',').map(s => s.trim()))}
                    placeholder="OpenAI, DeepSeek, Claude"
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="ai">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cpu className="h-5 w-5" />
                AI模型参数
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <Label>最大Token数</Label>
                  <Input
                    type="number"
                    value={settings.ai_model_settings.max_tokens}
                    onChange={(e) => updateSetting('ai_model_settings', 'max_tokens', parseInt(e.target.value) || 2000)}
                  />
                </div>
                <div>
                  <Label>Temperature</Label>
                  <Input
                    type="number"
                    step="0.1"
                    min="0"
                    max="2"
                    value={settings.ai_model_settings.temperature}
                    onChange={(e) => updateSetting('ai_model_settings', 'temperature', parseFloat(e.target.value) || 0.7)}
                  />
                </div>
                <div>
                  <Label>请求频率限制</Label>
                  <Input
                    type="number"
                    value={settings.ai_model_settings.rate_limit}
                    onChange={(e) => updateSetting('ai_model_settings', 'rate_limit', parseInt(e.target.value) || 100)}
                  />
                </div>
              </div>
              <div className="text-sm text-muted-foreground">
                <p>• 最大Token数：控制AI回复的最大长度</p>
                <p>• Temperature：控制回复的随机性（0-2，越高越随机）</p>
                <p>• 频率限制：每用户每小时的请求次数限制</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notification">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                通知设置
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <Label className="font-medium">邮件通知</Label>
                    <p className="text-sm text-muted-foreground">发送重要事件邮件</p>
                  </div>
                  <Switch
                    checked={settings.notification_settings.email_enabled}
                    onCheckedChange={(checked) => updateSetting('notification_settings', 'email_enabled', checked)}
                  />
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <Label className="font-medium">短信通知</Label>
                    <p className="text-sm text-muted-foreground">发送验证码和提醒</p>
                  </div>
                  <Switch
                    checked={settings.notification_settings.sms_enabled}
                    onCheckedChange={(checked) => updateSetting('notification_settings', 'sms_enabled', checked)}
                  />
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <Label className="font-medium">推送通知</Label>
                    <p className="text-sm text-muted-foreground">浏览器和App推送</p>
                  </div>
                  <Switch
                    checked={settings.notification_settings.push_enabled}
                    onCheckedChange={(checked) => updateSetting('notification_settings', 'push_enabled', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payment">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                支付方式
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <Label className="font-medium">微信支付</Label>
                    <p className="text-sm text-muted-foreground">微信扫码支付</p>
                  </div>
                  <Switch
                    checked={settings.payment_settings.wechat_enabled}
                    onCheckedChange={(checked) => updateSetting('payment_settings', 'wechat_enabled', checked)}
                  />
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <Label className="font-medium">支付宝</Label>
                    <p className="text-sm text-muted-foreground">支付宝支付</p>
                  </div>
                  <Switch
                    checked={settings.payment_settings.alipay_enabled}
                    onCheckedChange={(checked) => updateSetting('payment_settings', 'alipay_enabled', checked)}
                  />
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <Label className="font-medium">Stripe</Label>
                    <p className="text-sm text-muted-foreground">国际信用卡支付</p>
                  </div>
                  <Switch
                    checked={settings.payment_settings.stripe_enabled}
                    onCheckedChange={(checked) => updateSetting('payment_settings', 'stripe_enabled', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                安全设置
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <Label>会话超时时间（小时）</Label>
                  <Input
                    type="number"
                    min="1"
                    max="168"
                    value={settings.security_settings.session_timeout}
                    onChange={(e) => updateSetting('security_settings', 'session_timeout', parseInt(e.target.value) || 24)}
                  />
                </div>
                <div>
                  <Label>最大登录尝试次数</Label>
                  <Input
                    type="number"
                    min="1"
                    max="10"
                    value={settings.security_settings.max_login_attempts}
                    onChange={(e) => updateSetting('security_settings', 'max_login_attempts', parseInt(e.target.value) || 5)}
                  />
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <Label className="font-medium">IP白名单</Label>
                    <p className="text-sm text-muted-foreground">限制访问IP</p>
                  </div>
                  <Switch
                    checked={settings.security_settings.ip_whitelist_enabled}
                    onCheckedChange={(checked) => updateSetting('security_settings', 'ip_whitelist_enabled', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="advanced">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                高级配置
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm text-muted-foreground space-y-2">
                <p>高级配置选项包括：</p>
                <p>• 数据库连接池配置</p>
                <p>• 缓存策略设置</p>
                <p>• 日志级别配置</p>
                <p>• 性能监控参数</p>
                <p>• 第三方服务集成配置</p>
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                  <p className="text-yellow-800">
                    ⚠️ 注意：高级配置需要专业知识，修改前请备份数据。
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* 状态指示器 */}
      {hasChanges && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="flex items-center gap-2 p-4">
            <RefreshCw className="h-4 w-4 text-yellow-600" />
            <span className="text-sm text-yellow-800">
              您有未保存的更改，请点击"保存更改"按钮来应用设置。
            </span>
          </CardContent>
        </Card>
      )}
    </div>
  )
}