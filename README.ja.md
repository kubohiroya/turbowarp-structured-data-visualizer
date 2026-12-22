# TurboWarp-Structured-Data-Visualizer

<img src="assets/block-icon.svg" alt="" width="48" height="48">

[English](README.md) | 日本語

0以上の数を並べたJSON配列を、変数モニターで読める棒グラフや、値と添字を記したSVG文字列に変換します。

## 実行例

[TurboWarp Editor で開く](https://turbowarp.org/editor?project_url=https%3A%2F%2Fkubohiroya.github.io%2Fturbowarp-structured-data-visualizer%2Fsamples%2Farray-bars.sb3) · [SB3をダウンロード](https://kubohiroya.github.io/turbowarp-structured-data-visualizer/samples/array-bars.sb3)

上のリンクはGitHub Pagesへの反映後に利用できます。緑の旗を押すと、配列 `[2,6,4,8]` に対応する `▂▆▄█` が変数 Bars に表示されます。[編集用のソースと再生成方法](samples/README.md)も用意しています。

## ブロック

- [配列 [VALUES] の棒グラフ](https://kubohiroya.github.io/turbowarp-structured-data-visualizer/ja/#block-arrayBars) は各値を最大値に対する高さで表します。0は中点で示します。
- [配列 [VALUES] の棒グラフのSVG](https://kubohiroya.github.io/turbowarp-structured-data-visualizer/ja/#block-arraySvg) はSVGを文字列で返します。表示にはSVGに対応した機能を使います。

Structured DataのJSON取得ブロックを入力欄に入れるか、配列を直接記入してください。長さ4096 UTF-16コード単位以内、要素数1〜64の配列に対応します。各要素には0以上の有限の数を指定します。範囲外や不正な入力では空文字列を返します。ステージ上の表示や元の値は変更しません。

## 開発

Node.js 24以上とpnpm 11.28.8を使い、`pnpm install --frozen-lockfile` と `pnpm check` を実行します。`dist/structured-data-visualizer.js` をサンドボックスで読み込めます。実行中の外部通信、永続保存、DOM操作はありません。[描画方式の比較実験](https://github.com/kubohiroya/turbowarp-structured-data-visualizer/tree/main/experiment)は別に実行します。

## ライセンス

[MPL-2.0](LICENSE)
