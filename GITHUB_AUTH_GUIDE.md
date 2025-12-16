# 🔐 GitHub身份验证指南

## 问题说明

GitHub已不再支持密码认证，必须使用 **Personal Access Token (PAT)**。

## ✅ 解决方案：创建Personal Access Token

### 步骤1: 创建Token

1. **访问Token创建页面**:
   ```
   https://github.com/settings/tokens/new
   ```
   或
   - 访问 [https://github.com/settings/tokens](https://github.com/settings/tokens)
   - 点击 "Generate new token" → "Generate new token (classic)"

2. **配置Token**:
   - **Note**: `German Writing App Deployment`
   - **Expiration**: 选择期限（建议90天或No expiration）
   - **Select scopes**: 勾选 `repo` ✅
     - 这会自动勾选所有子权限（repo:status, repo_deployment, public_repo等）

3. **生成Token**:
   - 点击页面底部的 "Generate token" 按钮
   - ⚠️ **重要**: 立即复制token（格式类似：`ghp_xxxxxxxxxxxxxxxxxxxx`）
   - 这个token只显示一次，关闭页面后就看不到了

### 步骤2: 使用Token推送代码

#### 方法A: 直接在命令行使用（推荐）

```bash
# 推送时，当提示输入密码时，粘贴token而不是密码
git push -u origin main

# 输入：
# Username: Ericcartman888
# Password: ghp_你的token（粘贴刚才复制的token）
```

#### 方法B: 在URL中嵌入Token（临时，不推荐）

```bash
# 注意：这会将token保存在Git配置中，安全性较低
git remote set-url origin https://Ericcartman888:你的token@github.com/Ericcartman888/german-writing-app-cursor.git
git push -u origin main
```

#### 方法C: 使用Git凭据助手（推荐，一次性配置）

```bash
# 配置Git使用macOS钥匙串存储凭据
git config --global credential.helper osxkeychain

# 然后推送（第一次会提示输入用户名和token，之后会自动保存）
git push -u origin main
```

## 🔄 方法2: 使用SSH密钥（更安全，推荐长期使用）

### 步骤1: 检查是否已有SSH密钥

```bash
ls -al ~/.ssh
```

如果看到 `id_rsa` 或 `id_ed25519`，说明已有密钥。

### 步骤2: 如果没有，创建SSH密钥

```bash
ssh-keygen -t ed25519 -C "your_email@example.com"
```

按提示操作（可以直接回车使用默认设置）。

### 步骤3: 添加SSH密钥到GitHub

```bash
# 复制公钥内容
cat ~/.ssh/id_ed25519.pub
# 或
pbcopy < ~/.ssh/id_ed25519.pub
```

然后：
1. 访问 [https://github.com/settings/keys](https://github.com/settings/keys)
2. 点击 "New SSH key"
3. Title: `MacBook Air`
4. Key: 粘贴刚才复制的公钥
5. 点击 "Add SSH key"

### 步骤4: 更改remote为SSH

```bash
git remote set-url origin git@github.com:Ericcartman888/german-writing-app-cursor.git
git push -u origin main
```

## 🚀 方法3: 使用GitHub CLI（最简单）

如果已安装GitHub CLI：

```bash
# 登录GitHub
gh auth login

# 选择GitHub.com
# 选择HTTPS或SSH
# 选择浏览器登录或token登录

# 然后推送
git push -u origin main
```

## 📝 快速命令总结

### 使用Token（最简单）

1. 创建token: https://github.com/settings/tokens/new
2. 勾选 `repo` 权限
3. 复制token
4. 运行: `git push -u origin main`
5. 输入用户名: `Ericcartman888`
6. 输入密码: 粘贴token

### 使用SSH（更安全）

```bash
# 1. 检查/创建SSH密钥
ssh-keygen -t ed25519 -C "your_email@example.com"

# 2. 复制公钥并添加到GitHub
cat ~/.ssh/id_ed25519.pub

# 3. 更改remote
git remote set-url origin git@github.com:Ericcartman888/german-writing-app-cursor.git

# 4. 推送
git push -u origin main
```

## ⚠️ 重要提示

1. **Token安全**:
   - 不要将token提交到代码仓库
   - 不要分享token给他人
   - 如果token泄露，立即在GitHub上删除并重新创建

2. **Token权限**:
   - 只需要 `repo` 权限即可
   - 不要给过多权限

3. **Token过期**:
   - 如果token过期，需要重新创建
   - 建议设置较长的过期时间或选择"No expiration"

## 🆘 仍然遇到问题？

### 检查仓库是否存在

```bash
# 确认仓库URL正确
git remote -v
```

### 检查网络连接

```bash
# 测试GitHub连接
ping github.com
```

### 清除缓存的凭据

```bash
# macOS钥匙串
git credential-osxkeychain erase
host=github.com
protocol=https
# 按两次回车

# 然后重新推送
git push -u origin main
```

---

**推荐：先使用方法1（Personal Access Token），最简单快速！**

