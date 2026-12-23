import {describe, expect, it} from 'vitest';
import {playbackStatus} from '../src/playback-status.js';

const ready={available:true,target:true,name:true,active:false,attempted:false,frames:0,
  counts:{read:0},replaying:false,history:false};
describe('inspector feedback', () => {
  it('explains the initial empty view and never starts recording', () => {
    const status=playbackStatus(ready,true);
    expect(status.status).toBe('記録開始前');
    expect(status.empty).toContain('まだ記録されていません');
    expect(status.hint).toContain('教材で指定された操作');
  });
  it('distinguishes unavailable and missing choices', () => {
    expect(playbackStatus({...ready,available:false},true).status).toBe('観察機能を利用できません');
    expect(playbackStatus({...ready,name:false},true).status).toBe('観察対象を選択');
  });
  it('distinguishes zero operations from counts-only and frame capture', () => {
    expect(playbackStatus({...ready,active:true,attempted:true},true).status).toBe('記録中 · 操作待ち');
    expect(playbackStatus({...ready,attempted:true},true).status).toBe('記録終了 · 操作なし');
    expect(playbackStatus({...ready,attempted:true,counts:{read:3}},true).empty).toContain('集計のみ');
    expect(playbackStatus({...ready,attempted:true,frames:3},true).status).toBe('記録終了');
  });
  it('keeps viewing history and recording status distinct', () => {
    expect(playbackStatus({...ready,active:true,attempted:true,frames:2,history:true},true).status)
      .toBe('履歴を閲覧中 · 記録中');
    expect(playbackStatus({...ready,active:true,waiting:true},false).status).toBe('Waiting for next run');
  });
});
