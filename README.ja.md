# TurboWarp-Structured-Data-Visualizer

<img src="assets/block-icon.svg" alt="" width="48" height="48">

[English](README.md) | 日本語

JSONデータを、d3によるSVGグラフ、文字のスパークライン、JSONのアウトライン、要約統計量に変換します。TurboWarpのブロックとしても、JavaScriptのライブラリとしても使えます。

## 実行例

[TurboWarp Editor で開く](https://turbowarp.org/editor?project_url=https%3A%2F%2Fkubohiroya.github.io%2Fturbowarp-structured-data-visualizer%2Fsamples%2Farray-bars.sb3) · [SB3をダウンロード](https://kubohiroya.github.io/turbowarp-structured-data-visualizer/samples/array-bars.sb3)

上のリンクはGitHub Pagesへの反映後に利用できます。緑の旗を押すと、配列 `[2,6,4,8]` に対応する `▂▆▄█` が変数 Bars に表示されます。[編集用のソースと再生成方法](samples/README.md)も用意しています。

[グラフ集を TurboWarp Editor で開く](https://turbowarp.org/editor?project_url=https%3A%2F%2Fkubohiroya.github.io%2Fturbowarp-structured-data-visualizer%2Fsamples%2Fchart-gallery.sb3) · [SB3をダウンロード](https://kubohiroya.github.io/turbowarp-structured-data-visualizer/samples/chart-gallery.sb3)

緑の旗を押したあと、グラフをクリックするたびに12種類のグラフが順に切り替わります。グラフのSVGは、TurboWarpギャラリーの[Skins](https://extensions.turbowarp.org/Lily/Skins)拡張でスプライトの見た目にして表示します（ギャラリーの拡張は確認なしで読み込まれます）。変数 Trend と Mean にはスパークラインと平均値が表示されます。

## ブロック

- [配列 [VALUES] の棒グラフ](https://kubohiroya.github.io/turbowarp-structured-data-visualizer/ja/#block-arrayBars) は各値を最大値に対する高さで表します。0は中点で示します。
- [配列 [VALUES] の棒グラフのSVG](https://kubohiroya.github.io/turbowarp-structured-data-visualizer/ja/#block-arraySvg) はSVGを文字列で返します。表示にはSVGに対応した機能を使います。
- [[DATA] の [TYPE] グラフのSVG](https://kubohiroya.github.io/turbowarp-structured-data-visualizer/ja/#block-chartSvg) は棒・折れ線・面・散布図・ヒストグラム・円・ドーナツ・ヒートマップ・木・ツリーマップ・パック・サンバーストの12種類のグラフを描きます。
- [[DATA] の [TYPE] グラフのSVG（オプション [OPTIONS] ）](https://kubohiroya.github.io/turbowarp-structured-data-visualizer/ja/#block-chartSvgWithOptions) は大きさ・タイトル・配色・値ラベル・曲線・積み上げ・数値書式などをJSONで指定します。
- [SVG [SVG] の画像URI](https://kubohiroya.github.io/turbowarp-structured-data-visualizer/ja/#block-svgDataUri) はSVGを `data:` URIに変換し、URLから画像を読み込むブロックへ渡せるようにします。
- [[VALUES] のスパークライン](https://kubohiroya.github.io/turbowarp-structured-data-visualizer/ja/#block-sparkline) は負の値も含めて8段階の文字で表します。
- [JSON [DATA] のアウトライン](https://kubohiroya.github.io/turbowarp-structured-data-visualizer/ja/#block-jsonOutline) は任意のJSONを字下げした木の文字列にします。
- [配列 [VALUES] の [STAT]](https://kubohiroya.github.io/turbowarp-structured-data-visualizer/ja/#block-arrayStatistic) は個数・合計・最小・最大・平均・中央値・分散・標準偏差・四分位・範囲を返します。

Structured DataのJSON取得ブロックを入力欄に入れるか、JSONを直接記入してください。グラフの入力には数値の配列、`{"a":3}` のような連想配列、`[{"month":"Jan","apples":3}]` のような表、`[[x,y]]` の点列、2次元配列、任意の入れ子のJSONが使えます。各図形のタイトルにラベルと値が入るため、ビューアーのツールチップやスクリーンリーダーで読めます。オプションの一覧とデータ形式の詳細は[英語版README](README.md#options)にあります。

入力は65536 UTF-16コード単位、2000点、ヒートマップ10000セル、階層1000節点・32段までです。不正な入力では空文字列を返し、プロジェクトを止めません。従来の2ブロックは出力を変えず、長さ4096以内、要素数1〜64の0以上の有限の数の配列に対応します。ステージ上の表示や元の値は変更しません。

## JavaScriptから使う

同じ描画関数をd3同梱のESモジュールとして公開しています。他のパッケージは不要です。

```js
import {render} from '@kubohiroya/turbowarp-structured-data-visualizer/viz';
const svg = render({type: 'treemap', data: {a: 3, b: {c: 1, d: 2}}, options: {title: '構成'}});
```

## 開発

Node.js 24以上とpnpm 11.28.8を使い、`pnpm install --frozen-lockfile` と `pnpm check` を実行します。`dist/structured-data-visualizer.js` をサンドボックスで読み込めます。実行中の外部通信、永続保存、DOM操作はありません。d3は計算にだけ使い、SVGは文字列として組み立てます。拡張機能と `lib-module/` にはd3（ISC、d3-scale-chromaticはColorBrewerのApache-2.0表示を含む）を同梱し、各ビルドの末尾にライセンス文を付けます。[描画方式の比較実験](https://github.com/kubohiroya/turbowarp-structured-data-visualizer/tree/main/experiment)は別に実行します。

## ライセンス

[MPL-2.0](LICENSE)
