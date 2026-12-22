# TurboWarp Structured Data Visualizer

[親Epic #245](https://github.com/kubohiroya/turbowarp-plus-packages/issues/245) の [描画方式の比較 #247](https://github.com/kubohiroya/turbowarp-plus-packages/issues/247) 用に作成した、ローカルで動くP0試作です。比較アプリは拡張本体の配列ブロックと独立しています。

## デモの起動

リポジトリ直下で Node.js 24 以上と pnpm 11.28.8 を使います。

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm run experiment:build
pnpm run experiment:serve
```

[ローカルデモ](http://127.0.0.1:4173/) を開き、同じ二分木・閉路付き有向グラフで配置方式を切り替えます。「次を強調」で位置を維持した探索を、「末尾を削除・復元」で構造を変えた場合の再配置を比べます。配列と表はそれぞれ素のSVGとHTMLを使います。「要素一覧と接続先」で図のID、元ID、ラベル、辺を照合できます。MermaidコードはMarkdownのコードフェンスごとコピーできます。

ブラウザ試験ではローカルのChromiumまたはChromeを指定します。別々に実行する場合は先にビルドしてください。

```sh
export CHROME=/usr/bin/chromium
pnpm run experiment:smoke
pnpm run experiment:bench
```

- smoke は10頂点の8通り、WASMを許可・禁止したCSP、失敗時の表表示、強調と停止、Mermaid出力、外部リクエストの有無を確認します。
- bench は24通りを測り、[results.json](./results.json) を上書きします。数分かかります。集計方法と採否は [ADR](./ADR.md) に記録しています。
- 実行時はループバックで配布したファイルだけを読みます。依存のインストール後は外部ネットワークを必要としません。Workerと分割JSを使うため、ビルド結果を file URL で直接開く方式は対象外です。

## カタログとの接続

[定義仕様 #254](https://github.com/kubohiroya/turbowarp-plus-packages/issues/254) の有向グラフ例は次の呼び出しで変換できます。

```js
import {project, mermaidSource} from './graph.ts';
const data = project(entry.visualization, entry.initial.nodes, entry.initial.edges);
console.log(mermaidSource(data));
```

上から下への表示と、呼び出し側が解決した頂点・辺を扱います。図のキーは n0 から連番で生成し、カタログにDOTやMermaidの構文を持たせません。実装間での比較用に、木は完全二分木、閉路付きの図は末尾から根へ戻る辺を1本加えた形に限定しています。一般グラフの配置と任意パスの評価はこのデモの対象外です。

上限は500頂点、1000辺、ID 128・ラベル64 UTF-16コード単位です。重複IDと存在しない辺の端点は拒否します。ラベルはDOMのテキストとして挿入し、DOTには生成キーだけを渡します。Mermaidでは文字・数字・空白・一部の記号以外を U+ 表記にします。エスケープ後の表示は可逆とは限らないため、元の値は要素一覧で確認してください。Mermaidの出力からは必要な形状とテキストだけを新しいSVGへ写し、元のスタイル、リンク、イベントや外部オブジェクトを取り込みません。
