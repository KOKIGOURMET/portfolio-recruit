# KOKI NAKAJIMA — Portfolio

**最適解を導き、事業の売上に道筋を。**

🔗 **公開URL**：https://kokigourmet.github.io/portfolio-recruit/

中嶋 浩希（Koki Nakajima）の転職活動用ポートフォリオサイトです。
EC・デジタルマーケティング／法人営業・新規事業立ち上げの実績を、ビジュアルと数字で直感的に伝えることを目的としています。
あわせて、本サイト自体を **生成AI（Claude Code）活用力・Web実装力・Git運用力** のスキル証明として、要件定義から設計・実装・公開まで自ら構築しました。

> 本サイトは転職活動用のため、全ページに `noindex, nofollow` を設定し、検索エンジンには掲載していません。

---

## ページ構成

| ページ | 内容 |
| --- | --- |
| `index.html` | トップページ。Hero → Key Metrics → Philosophy → Approach → 経歴・実績 → プロフィール・スキル → Closing の流れで構成 |
| `work-matsumaru.html` | 食品EC「松丸産直デパート」のマーケティング全般（Shopify移行・SNS・LP改修・AI×SEO・メルマガCRM） |
| `work-tdv.html` | オーダースーツ事業「Tailleur De Vie」の立ち上げ |
| `work-bondlove.html` | 高単価ジュエリーのSNS運用代行（株式会社Bond Love） |
| `work-catering.html` | 出張料理サービスの自社運営 |
| `suit-lp.html` | Tailleur De Vie のリメイク版LP（当時の写真素材で再構築したアーカイブ） |

実績詳細の4ページは共通テンプレートで、「成果サマリー → メタ情報（期間・ツール・担当フェーズ）→ 課題・背景 → 意図・目的 → 行動 → 結果 → ギャラリー」の順に構成しています。

## 主な特徴

- **経営層・意思決定者向けの静かなデザイン**：明朝体の見出し、白 × エグゼクティブネイビー × 真鍮ゴールド、角丸を使わない直線と1px罫線で構成
- **思想から実績へつながる構成**：Philosophy（問い）→ Approach（提供価値）→ 経歴・実績（証拠）の順に、数値の重複なく展開。長文と大量の写真は詳細ページへ分離
- **数値の性質に合わせたデータビジュアライゼーション**（ライブラリ不使用・インラインSVG＋CSS）
  | 数値の性質 | 表現 | 例 |
  | --- | --- | --- |
  | 削減・時短 | 水平バー比較 | AI×SEO 記事制作 180分 → 20分 |
  | 倍率の跳躍 | 2本縦棒比較 | LP購入手続き到達率 0.33% → 1.59% |
  | 継続成長 | 折れ線スパークライン | Instagram 700 → 3,000 → 9,872名 |
  | 0→1 | ゼロ起点ステップ | 清掃事業 0社 → 大手3社提携 |
  | 構成比 | 構成比バー＋ドット | 非広告売上に占めるメルマガ経由 41% |
- **経歴×実績の Sticky 連動**：PCでは右カラムのスクロールに合わせて、左に固定した写真がクロスフェードで切り替わる
- **アクセシビリティ**：WAI-ARIA準拠のタブ、キーボード操作・フォーカス管理付きのライトボックス、`prefers-reduced-motion` 時はアニメーションなしで表示
- **フォールバック**：GSAPのCDNが読み込めない環境でも、全コンテンツを静的に表示（Sticky 連動は IntersectionObserver で動作）

## 技術構成

- **マークアップ／スタイル**：HTML5 / CSS3（CSS Variables によるデザイントークン管理）
- **スクリプト**：Vanilla JavaScript（フレームワーク・ビルド工程なし）
- **アニメーション**：GSAP 3 + ScrollTrigger（CDN）
- **チャート**：インラインSVG＋CSS（外部チャートライブラリなし）
- **フォント**：Shippori Mincho / Noto Sans JP / Cormorant Garamond / Inter（Google Fonts）
- **ホスティング**：GitHub Pages（静的サイト）— https://kokigourmet.github.io/portfolio-recruit/
- **対応環境**：PC（1440px）・タブレット（768px）・SP（375px）で横スクロールなしを検証済み

### デザインシステム

戦略マーケティングファームのような、経営層・意思決定者に向けた静かで格調高いトーン。装飾を引き算し、余白・写真・1px罫線で品格を表現しています。

| 用途 | 指定 |
| --- | --- |
| ベース白 ／ セクション切替 | `#FFFFFF` ／ `#F6F6F4` |
| エグゼクティブネイビー（帯・ボタン） | `#121926` |
| 本文 ／ サブテキスト | `#1C1F26` ／ `#5A606E` |
| アクセント（真鍮ゴールド） | `#9A7D4E` |
| 罫線 | `1px solid #E2E0DA` |
| チャート：基準 ／ 成果 ／ 強調 | `#D8D6D0` ／ `#121926` ／ `#9A7D4E` |
| 見出し書体 | Shippori Mincho（500 / 600、字間 0.06〜0.08em） |
| 本文 ／ 欧文ラベル・数値 | Noto Sans JP ／ Cormorant Garamond・Inter |
| 角丸 | 0px（カード・写真・ボタン・バッジ） |
| リメイクLP（`suit-lp.html`） | `#0F1012` × `#C5A880`（ダークラグジュアリー） |

## 開発手法

生成AI（Claude Code）を開発パートナーとし、実務での「AIを使った仕組み化」と同じプロセスで制作しました。

1. **要件定義**：採用担当者に伝えるべき実績・KPIを整理し、目的・ターゲット・デザイン方針を言語化
2. **設計書の作成**：ページ構成・コンテンツ・デザイン・Git運用ルールを [`SPEC.md`](SPEC.md) に集約（仕様変更のたびに更新）
3. **段階的な実装**：Claude Code と協働し、フェーズ単位で実装 → 表示・動作確認 → コミット
4. **検証**：ヘッドレスChromeで PC・タブレット・SP のスクリーンショットと動作テスト（リンク・画像パス・ライトボックス・アニメーション）を実施
5. **Git運用**：フェーズ完了ごとに日本語のコミットメッセージで記録し、`test` ブランチで確認してから反映

| フェーズ | 内容 |
| --- | --- |
| Phase 1 | ディレクトリ構成・デザイントークン・トップページの骨格 |
| Phase 2 | 実績4案件のコンテンツ・ギャラリー・タブ切替 |
| Phase 3 | GSAPアニメーション・ライトボックス、LP構成へのリファクタリング（詳細ページ分離・データビジュアライゼーション） |
| Phase 4 | リメイク版LP（`suit-lp.html`）と相互リンク |
| Phase 5 | メタ情報・ファビコン・リンク／画像パス・レスポンシブの最終検証 |
| Brush-up | 経営層向けデザインへの刷新（明朝体・ネイビー・1px罫線）、Philosophy / Approach の新設 |

## ディレクトリ構成

```
.
├── index.html               # トップLP
├── work-matsumaru.html      # 実績詳細
├── work-tdv.html
├── work-bondlove.html
├── work-catering.html
├── suit-lp.html             # リメイク版LP
├── css/
│   ├── style.css            # トップLP・実績詳細の共通スタイル
│   └── suit-lp.css          # リメイク版LP専用
├── js/
│   └── main.js              # アニメーション・Sticky連動・タブ・ライトボックス
├── assets/
│   ├── favicon.svg
│   └── images/              # 写真素材（57枚）
└── SPEC.md                  # 設計書
```

## ローカルでの閲覧

公開版は https://kokigourmet.github.io/portfolio-recruit/ から閲覧できます。ビルド不要の静的サイトのため、ローカルではリポジトリをクローンして `index.html` をブラウザで開くだけで表示できます。

```bash
git clone https://github.com/KOKIGOURMET/portfolio-recruit.git
cd portfolio-recruit
open index.html   # macOS の場合
```

---

© Koki Nakajima. 掲載している写真・実績は本人の業務・事業に関するものです。無断転載はご遠慮ください。
