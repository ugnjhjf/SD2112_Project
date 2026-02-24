# 安装说明

## 系统依赖（macOS）

如果遇到 `canvas` 库相关错误，请确保已安装以下系统依赖：

### 使用 Homebrew 安装

```bash
brew install pkg-config cairo pango libpng jpeg giflib librsvg
```

### 使用 MacPorts 安装

```bash
sudo port install pkgconfig cairo pango libpng jpeg giflib librsvg
```

## 安装项目依赖

```bash
npm install
```

## 常见问题

### 1. Canvas 模块加载失败

**错误信息**: `Cannot find module 'canvas'` 或 `The module 'canvas' was compiled against a different Node.js version`

**解决方案**:
1. 确保已安装系统依赖（见上方）
2. 重新安装 node_modules:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

### 2. 原生模块编译错误

**错误信息**: `node-gyp rebuild failed`

**解决方案**:
1. 确保已安装 Xcode Command Line Tools:
   ```bash
   xcode-select --install
   ```
2. 重新安装 canvas:
   ```bash
   npm rebuild canvas
   ```

### 3. 权限问题

如果遇到权限错误，可能需要使用 `sudo`（不推荐）或修复 npm 权限。

## 验证安装

运行开发服务器后，查看终端输出。如果看到以下日志，说明运行正常：

```
收到请求 - 图片数据长度: [数字] 文字长度: [数字]
开始生成排版...
开始处理图片数据...
图片Buffer大小: [数字]
加载图片...
图片加载成功，尺寸: [宽度] x [高度]
开始生成布局1...
...
```

如果看到错误信息，请检查上述步骤。
