# ADR 001　データ構造を表示する方式の選定

対象は [Epic #245 の P0 #247](https://github.com/kubohiroya/turbowarp-plus-packages/issues/247)。本試作の測定に基づくP1向けの決定。

## 用途別の選択

| 用途 | 採用案 | 理由と代替 |
|---|---|---|
| 配列と表 | SVG と HTML | 添字を座標に直接変換できる。表の行と列を保てる。小さな配列にグラフの自動配置は不要。 |
| 探索や木のライブ表示 | [D3のキー付き更新](https://d3js.org/d3-selection/joining)と[木配置](https://d3js.org/d3-hierarchy/tree) | 小さい転送量で既存ノードを再利用できる。強調だけなら共通のクラス更新で済む。密な一般グラフには別の配置が必要。 |
| 複雑な有向図や静的な配置 | [GraphvizのJSON](https://graphviz.org/docs/outputs/json/)を[Web Worker内のViz.js](https://viz-js.com/api/)で生成する選択肢を残す | 自動配置した座標を共通SVGへ渡せる。WASMを初期画面に同梱しない。再配置での移動量が大きい場合は配置を保持し、明示操作で再計算する。 |
| 教材・Markdown共有 | [MermaidテキストをGitHubへ掲載](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams) | 文字列生成にMermaid本体は不要。[直接描画](https://mermaid.js.org/config/usage.html)は小さい静的プレビュー用に限定する。構造を変えるたびに大きな図を再生成すると操作の応答を妨げる。 |

## 測定

Debian 13 x64、Intel Xeon Platinum 8573C の共有環境、Node.js 24.24.0、Playwright Core 1.56.1、headless Chromium 141.0.7390.0（@sparticuz/chromium 141.0.0）、1280×720、GPU無効、Noto Sans CJK JPあり。依存版は package-lock.json に固定。手順は [README](./README.md)、全24条件は [results.json](./results.json)。

- first は別ページごとの初回描画1回。ページ読込後から遅延モジュールの取得・初期化・DOM更新・レイアウトまでのms。描画後の画面転送や初期HTML配信時間は含めない。
- mark は強調だけの更新20回、edit は末尾の削除と復元を交互に20回。いずれも経過msの昇順19番目をp95とする。構造変更時には共通の対応表とMarkdownも再生成する。単体ライブラリの速度とは区別する。
- markShift、editShift は初期状態から強調後、または1個削除後に、共通の要素の左上が動いた最大距離（CSS px）。このデータでは末尾の削除後も残る要素のDOM順が同じ。配置全体の平行移動も含む。
- gzip は当該ページとWorkerで取得したJSファイルを重複なく個々に gzip した合計バイト数。共通コードを含む。全ビルドの大きさと実転送量を区別する。
- heapMB は最後の計測後にメインページで参照した Chromium の usedJSHeapSize（10進MB）。GCで変動し、Worker、WASM、DOMを含むプロセス全体の最大メモリは測れない。端末間の優劣やブラウザの最低要件はこの結果から決めない。

### 500頂点の結果

| 方式 | データ | 初回 ms | 強調 p95 ms | 削除・復元 p95 ms | 削除後の最大移動 px | ヒープ MB | JS gzip bytes |
|---|---|---:|---:|---:|---:|---:|---:|
| mermaid | tree | 2608.2 | 0.4 | 2161.3 | 76.4 | 44 | 186531 |
| mermaid | graph | 2474.9 | 0.7 | 2549.4 | 850.4 | 63 | 186531 |
| viz | tree | 331.1 | 0.7 | 198.7 | 2025 | 5 | 495935 |
| viz | graph | 371.6 | 0.5 | 201.8 | 225 | 5 | 495935 |
| d3 | tree | 80.6 | 0.3 | 41.6 | 41 | 3 | 9767 |
| d3 | graph | 162.4 | 0.6 | 134.8 | 41 | 4 | 9767 |
| native | array | 37.3 | 0.3 | 31.3 | 0 | 2 | 3361 |
| native | table | 83.3 | 6.3 | 56.8 | 0 | 2 | 3361 |

強調だけの更新では24条件すべてで座標の移動が0だった。ライブ表示では構造の変更時だけ配置を計算し、比較対象の移動には既存の要素を使う。

## 表示と障害時の挙動

- 「点0」など和文ラベルを全条件で照合。画面でも10頂点のMermaid有向図を確認した。要素一覧に元ID・ラベル・接続先、現在位置には強調色・枠線・読み上げ可能なステータスを併用した。長文の折り返し、実際のスクリーンリーダーとタッチ端末、Safari・Firefoxでの挙動は未検証。
- D3は必要な関数を遅延ロードし、Graphvizは別のローカルWorkerで実行する。Mermaidは直接描画時にだけ読み込む。ローカルサーバーを使用し、ブラウザ試験で外部へのリクエストがないことを確認した。
- CSPでWorkerを同一オリジンに限定した。WASMが許可された場合と禁止された場合の両方を試験し、後者では表に切り替えた。試作ではMermaidの内部描画にインラインスタイルを許可している。本体のCSP緩和を前提としない。
- 中止時はWorkerを終了し古い計算結果を破棄する。メインスレッドの同期処理や進行中のMermaid処理は強制終了できない。実用時の入力上限と待機表示が必要。密なグラフ、自由入力のDOTやMermaid文、実行中の任意コード入力は今回の範囲外。

## 依存とライセンス

d3-hierarchy 3.1.2 と d3-selection 3.0.0 は ISC、Mermaid 11.12.2 は MIT、@viz-js/viz 3.32.0 のラッパーは MIT。内蔵の [Graphviz 16.1.3](https://graphviz.org/license/) には EPL-2.0 が適用される。ビルド用 esbuild 0.25.12 は MIT、Playwright Core は Apache-2.0。試作ではソースとロックファイルのみを管理する。公開用バンドルを作る際には推移依存を含めてライセンス表示とソース提供条件を確認する。
