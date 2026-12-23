// The inspector opens without starting observation. Distinguish selection,
// waiting, empty capture and a deliberate counts-only capture.
export function playbackStatus(input: {
  available: boolean; target: boolean; name: boolean; active: boolean;
  waiting?: boolean; attempted: boolean; frames: number; counts: object;
  replaying: boolean; history: boolean;
}, ja: boolean) {
  const t = (jp: string, en: string) => ja ? jp : en;
  const counted = Object.values(input.counts).some(value =>
    typeof value === 'number' && value > 0);
  const recorded = input.frames > 0 || counted;
  const empty = counted ? t('集計のみ：操作回数は「計測」で確認できます。', 'Counts only: open Metrics to view totals.') :
    input.active ? t('操作を待っています。観察対象のデータを使う実習を実行してください。', 'Waiting for operations. Run code that uses the selected data.') :
    input.attempted ? t('対象の操作が記録されませんでした。対象・データ名を確認して再実行してください。', 'No operations were captured. Check the target and name, then try again.') :
    t('まだ記録されていません。「記録開始」のあとに実習を実行します。', 'No recording yet. Record, then run the exercise.');
  if (!input.available) return {
    status: t('観察機能を利用できません', 'Inspector unavailable'),
    hint: t('「構造化データ」拡張機能を読み込み直してください。', 'Load the Structured Data extension.'),
    empty: t('観察機能を利用できないため、まだ値を表示できません。', 'Values are unavailable until the observer is ready.')
  };
  if (!input.target || !input.name) return {
    status: t('観察対象を選択', 'Choose observation target'),
    hint: t('対象とデータ名を選んでください。', 'Choose a target and data name.'),
    empty: t('観察対象が未選択です。', 'No observation target selected.')
  };
  const activeStatus = input.waiting ? t('次の実行を待機中', 'Waiting for next run') :
    input.frames || counted ? t('記録中', 'Recording') : t('記録中 · 操作待ち', 'Recording · waiting for operations');
  const status = input.replaying ? t('再生中', 'Replaying') : input.history ? t('履歴を閲覧中', 'Viewing history') :
    input.active ? activeStatus : recorded ? t('記録終了', 'Recording ended') :
    input.attempted ? t('記録終了 · 操作なし', 'Recording ended · no operations') : t('記録開始前', 'Ready to record');
  return {
    status: status + (input.active && (input.replaying || input.history) ? ' · ' + activeStatus : ''),
    empty,
    hint: input.active ? t('教材で指定された操作（緑の旗やブロックのクリックなど）で実行。「記録終了」は作品を止めません。', 'Run as directed by the lesson (green flag or click a script). Ending recording does not stop the project.') :
      recorded ? t('記録した操作と値を確認できます。再生しても作品は変わりません。', 'Inspect the recorded operations and values. Replay does not change the project.') :
      t('対象を確認し、「記録開始」を押してから教材で指定された操作を実行します。', 'Check the target, start recording, then run as directed by the lesson.')
  };
}
