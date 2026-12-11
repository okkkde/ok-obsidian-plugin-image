# Ok Obsidian Plugin Image

Languages: [English](#english) | [简体中文](#简体中文) | [繁體中文](#繁體中文) | [한국어](#한국어) | [日本語](#日本語)

## English

An Obsidian plugin that uploads pasted and embedded images to a remote GitHub repository.

### Features

- Upload pasted image files before inserting the final Markdown image link.
- Upload image links in the current note on save or by command.
- Upload the image under the cursor or current selection from the editor context menu.
- Replace image links in place only after upload succeeds.
- Optionally delete original local vault images after successful upload and replacement.
- Generate public URLs with GitHub raw URLs or a custom domain/CDN.
- Authenticated private GitHub image preview without secrets in Markdown.
- Configurable upload concurrency and log level.
- Short-lived in-memory hash cache reuses recently uploaded image URLs and skips duplicate uploads.
- Drag rendered images to resize them proportionally and save the result as Markdown attributes.
- Uploaded image paths use `document-name/original-image-name-random.ext`.
- UI languages: Simplified Chinese, Traditional Chinese, English, Korean, Japanese.

### Configuration

Open Obsidian settings, find **Ok Obsidian Plugin Image**, then configure:

- GitHub repository short path: `owner/repo`
- Branch, for example `main`
- Personal Access Token with `contents:write` access to the repository
- Optional custom domain or CDN, for example `https://img.example.com`
- Upload concurrency
- Log level

Uploaded images are stored under a sanitized current-document folder. For example, pasting `screenshot.png` into `My Note.md` creates a path like:

```text
My-Note/screenshot-a1b2c3d4e5.png
```

### Private Repositories

Enable **Private repository preview** on each device that opens private images. The plugin reads images through the GitHub Contents API, using the optional Contents: read token or falling back to the upload token. New links contain only the repository, branch and path. Keep the old CDN setting to recognise existing CDN links; expect private images to be unavailable outside configured Obsidian clients. Disable automatic local image deletion until preview is verified. Older credential-bearing links are not rewritten automatically; remove or rotate any token previously stored in a note.

### Development

```bash
npm install
npm run dev
npm run build
```

For manual testing, copy or symlink this repository into:

```text
<vault>/.obsidian/plugins/ok-obsidian-plugin-image
```

Runtime files:

- `manifest.json`
- `main.js`
- `styles.css`

### Release Flow

This project uses Changesets and GitHub Actions.

- New commits on `main` with changesets create or update a version PR.
- Merging the version PR updates version files and changelog.
- After merge, the release workflow builds the plugin, creates a tag, creates a GitHub Release, and uploads `main.js`, `manifest.json`, and `styles.css`.

## 简体中文

这是一个 Obsidian 插件，用于把粘贴图片和笔记中的图片上传到远程 GitHub 仓库。

### 功能

- 粘贴图片文件时先上传，再插入最终的 Markdown 图片链接。
- 保存笔记或执行命令时，上传当前笔记中的图片链接。
- 在编辑器右键菜单中上传光标处或选区内的图片。
- 仅在上传成功后原地替换图片链接。
- 可选：上传并替换成功后删除 vault 内的原始本地图片。
- 支持 GitHub raw URL 或自定义域名/CDN 生成公开图片地址。
- 支持私有 GitHub 图片预览，不在 Markdown 地址中保存令牌。
- 可配置上传并发数和日志等级。
- 短时间内存哈希缓存会复用最近上传过的图片地址，跳过重复上传。
- 可拖拽调整渲染图片大小，按等比例缩放，并将结果保存为 Markdown attributes。
- 上传路径格式为 `文档名/图片原始名-随机字符串.ext`。
- 界面语言：简体中文、繁體中文、English、한국어、日本語。

### 配置

打开 Obsidian 设置，找到 **Ok Obsidian Plugin Image**，然后配置：

- GitHub 仓库 short path：`owner/repo`
- 分支，例如 `main`
- 拥有目标仓库 `contents:write` 权限的 Personal Access Token
- 可选自定义域名或 CDN，例如 `https://img.example.com`
- 上传并发数
- 日志等级

上传图片会放在当前文档名合规化后的目录下。例如在 `我的笔记.md` 中粘贴 `截图.png`，会生成类似：

```text
我的笔记/截图-a1b2c3d4e5.png
```

### 私有仓库

在每台设备启用「私有仓库图片预览」。插件使用可选的 Contents: read 只读令牌读取；未填写时使用上传令牌。新链接不含令牌。保留旧 CDN 设置可识别历史链接；没有安装并设置插件的客户端无法预览私有图。确认显示正常前，请保留本地原图。旧版已写入正文的凭据不会自动移除，如有请清理并轮换令牌。

### 开发

```bash
npm install
npm run dev
npm run build
```

手动测试时，把本仓库复制或软链接到：

```text
<vault>/.obsidian/plugins/ok-obsidian-plugin-image
```

运行时文件：

- `manifest.json`
- `main.js`
- `styles.css`

### 发布流程

本项目使用 Changesets 和 GitHub Actions。

- 带 changeset 的新提交进入 `main` 后，会创建或更新 version PR。
- 合并 version PR 后会更新版本文件和 changelog。
- 合并后 release workflow 会构建插件、创建 tag、创建 GitHub Release，并上传 `main.js`、`manifest.json`、`styles.css`。

## 繁體中文

這是一個 Obsidian 外掛，用於將貼上的圖片與筆記中的圖片上傳到遠端 GitHub 倉庫。

### 功能

- 貼上圖片檔案時先上傳，再插入最終 Markdown 圖片連結。
- 儲存筆記或執行命令時，上傳目前筆記中的圖片連結。
- 從編輯器右鍵選單上傳游標處或選取範圍內的圖片。
- 僅在上傳成功後原地替換圖片連結。
- 可選：上傳並替換成功後刪除 vault 內的原始本機圖片。
- 支援 GitHub raw URL 或自訂網域/CDN 產生公開圖片位址。
- 支援私有 GitHub 圖片預覽，不在 Markdown 位址中儲存權杖。
- 可設定上傳並行數與日誌等級。
- 短時間記憶體雜湊快取會重用最近上傳過的圖片位址，跳過重複上傳。
- 可拖曳調整渲染圖片大小，按等比例縮放，並將結果儲存為 Markdown attributes。
- 上傳路徑格式為 `文件名/圖片原始名-隨機字串.ext`。
- 介面語言：简体中文、繁體中文、English、한국어、日本語。

### 設定

開啟 Obsidian 設定，找到 **Ok Obsidian Plugin Image**，然後設定：

- GitHub 倉庫 short path：`owner/repo`
- 分支，例如 `main`
- 具備目標倉庫 `contents:write` 權限的 Personal Access Token
- 可選自訂網域或 CDN，例如 `https://img.example.com`
- 上傳並行數
- 日誌等級

上傳圖片會放在目前文件名合規化後的目錄下。例如在 `我的筆記.md` 中貼上 `截圖.png`，會產生類似：

```text
我的筆記/截圖-a1b2c3d4e5.png
```

### 私有倉庫

在每台裝置啟用「私有儲存庫圖片預覽」。可設定 Contents: read 唯讀權杖；若未填寫則使用上傳權杖。新連結不含權杖，保留原有 CDN 設定可辨識舊連結。沒有設定外掛的用戶端無法預覽私有圖。舊連結中的權杖不會自動移除，請清理並輪替。

### 開發

```bash
npm install
npm run dev
npm run build
```

手動測試時，將本倉庫複製或建立符號連結到：

```text
<vault>/.obsidian/plugins/ok-obsidian-plugin-image
```

執行時檔案：

- `manifest.json`
- `main.js`
- `styles.css`

### 發布流程

本專案使用 Changesets 和 GitHub Actions。

- 帶有 changeset 的新提交進入 `main` 後，會建立或更新 version PR。
- 合併 version PR 後會更新版本檔案與 changelog。
- 合併後 release workflow 會建置外掛、建立 tag、建立 GitHub Release，並上傳 `main.js`、`manifest.json`、`styles.css`。

## 한국어

붙여넣은 이미지와 노트 안의 이미지를 원격 GitHub 저장소로 업로드하는 Obsidian 플러그인입니다.

### 기능

- 이미지 파일을 붙여넣으면 먼저 업로드한 뒤 최종 Markdown 이미지 링크를 삽입합니다.
- 노트 저장 시 또는 명령 실행 시 현재 노트의 이미지 링크를 업로드합니다.
- 편집기 컨텍스트 메뉴에서 커서 위치 또는 선택 영역의 이미지를 업로드합니다.
- 업로드가 성공한 뒤에만 이미지 링크를 제자리에서 교체합니다.
- 선택 사항: 업로드와 교체가 성공하면 vault의 원본 로컬 이미지를 삭제합니다.
- GitHub raw URL 또는 사용자 지정 도메인/CDN으로 공개 이미지 URL을 생성합니다.
- Markdown에 토큰을 저장하지 않는 비공개 GitHub 이미지 미리보기.
- 업로드 동시성 및 로그 레벨을 설정할 수 있습니다.
- 짧은 시간 동안 유지되는 메모리 해시 캐시가 최근 업로드된 이미지 URL을 재사용하여 중복 업로드를 건너뜁니다.
- 렌더링된 이미지를 드래그하여 비율을 유지한 채 크기를 조정하고 결과를 Markdown attributes로 저장합니다.
- 업로드 경로 형식은 `문서명/원본이미지명-랜덤문자열.ext`입니다.
- UI 언어: 简体中文, 繁體中文, English, 한국어, 日本語.

### 설정

Obsidian 설정에서 **Ok Obsidian Plugin Image**를 찾아 다음을 설정합니다.

- GitHub 저장소 short path: `owner/repo`
- 브랜치, 예: `main`
- 대상 저장소에 `contents:write` 권한이 있는 Personal Access Token
- 선택 사항인 사용자 지정 도메인 또는 CDN, 예: `https://img.example.com`
- 업로드 동시성
- 로그 레벨

업로드된 이미지는 현재 문서명을 정리한 폴더 아래에 저장됩니다. 예를 들어 `내 노트.md`에 `screenshot.png`를 붙여넣으면 다음과 비슷한 경로가 생성됩니다.

```text
내-노트/screenshot-a1b2c3d4e5.png
```

### 비공개 저장소

각 Obsidian 기기에서 비공개 저장소 이미지 미리보기를 켜세요. 선택한 Contents: read 토큰 또는 업로드 토큰으로 GitHub API에 인증합니다. 새 링크에는 토큰이 없습니다. 이전 CDN 설정은 기존 링크를 인식하는 데 사용합니다. 이전 링크에 토큰이 있다면 직접 제거하고 교체하세요.

### 개발

```bash
npm install
npm run dev
npm run build
```

수동 테스트를 위해 이 저장소를 다음 위치로 복사하거나 심볼릭 링크합니다.

```text
<vault>/.obsidian/plugins/ok-obsidian-plugin-image
```

런타임 파일:

- `manifest.json`
- `main.js`
- `styles.css`

### 릴리스 흐름

이 프로젝트는 Changesets와 GitHub Actions를 사용합니다.

- changeset이 포함된 새 커밋이 `main`에 들어가면 version PR을 만들거나 업데이트합니다.
- version PR을 병합하면 버전 파일과 changelog가 업데이트됩니다.
- 병합 후 release workflow가 플러그인을 빌드하고 tag와 GitHub Release를 만든 뒤 `main.js`, `manifest.json`, `styles.css`를 업로드합니다.

## 日本語

貼り付けた画像やノート内の画像をリモート GitHub リポジトリへアップロードする Obsidian プラグインです。

### 機能

- 画像ファイルを貼り付けたとき、先にアップロードしてから最終的な Markdown 画像リンクを挿入します。
- ノート保存時、またはコマンド実行時に、現在のノート内の画像リンクをアップロードします。
- エディターのコンテキストメニューから、カーソル位置または選択範囲内の画像をアップロードします。
- アップロード成功後にのみ画像リンクをその場で置換します。
- 任意: アップロードと置換が成功した後、vault 内の元ローカル画像を削除します。
- GitHub raw URL またはカスタムドメイン/CDN で公開画像 URL を生成します。
- Markdown にトークンを保存しないプライベート GitHub 画像のプレビュー。
- アップロード同時数とログレベルを設定できます。
- 短時間のインメモリハッシュキャッシュにより、最近アップロードした画像 URL を再利用し、重複アップロードをスキップします。
- レンダリングされた画像をドラッグして縦横比を保ったままリサイズし、結果を Markdown attributes として保存します。
- アップロードパス形式は `ドキュメント名/元画像名-ランダム文字列.ext` です。
- UI 言語: 简体中文、繁體中文、English、한국어、日本語。

### 設定

Obsidian 設定で **Ok Obsidian Plugin Image** を探し、次を設定します。

- GitHub リポジトリ short path: `owner/repo`
- ブランチ、例: `main`
- 対象リポジトリに `contents:write` 権限を持つ Personal Access Token
- 任意のカスタムドメインまたは CDN、例: `https://img.example.com`
- アップロード同時数
- ログレベル

アップロード画像は、現在のドキュメント名を整形したフォルダーの下に保存されます。例えば `私のノート.md` に `screenshot.png` を貼り付けると、次のようなパスが作成されます。

```text
私のノート/screenshot-a1b2c3d4e5.png
```

### プライベートリポジトリ

各端末でプライベート画像のプレビューを有効にしてください。読み取り専用トークン (Contents: read) を設定できます。未設定ならアップロード用トークンを使用します。新しいリンクにトークンは含まれず、既存の CDN 設定は古いリンクの認識に使います。過去のリンクにトークンがある場合は手動で除去・更新してください。

### 開発

```bash
npm install
npm run dev
npm run build
```

手動テストでは、このリポジトリを次の場所へコピーまたはシンボリックリンクします。

```text
<vault>/.obsidian/plugins/ok-obsidian-plugin-image
```

ランタイムファイル:

- `manifest.json`
- `main.js`
- `styles.css`

### リリースフロー

このプロジェクトは Changesets と GitHub Actions を使用します。

- changeset を含む新しいコミットが `main` に入ると、version PR が作成または更新されます。
- version PR をマージすると、バージョンファイルと changelog が更新されます。
- マージ後、release workflow がプラグインをビルドし、tag と GitHub Release を作成して、`main.js`、`manifest.json`、`styles.css` をアップロードします。
