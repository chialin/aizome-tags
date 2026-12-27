/**
 * 在一行文字裡找 #標籤。中文、日文、英文、數字、- _ / 都算標籤的一部分；
 * # 前面要是行首、空白或括號，所以網址裡的 #、標題的「# 」不會算進來。
 */
export const TAG_RE = /(?<=^|[\s(（「『])#([^\s#!$%^&*()+=\[\]{};:'",.<>?\\|`~，。、；：！？（）「」『』【】《》〈〉]+)/gu;

export function findTags(line: string): { from: number; to: number; name: string }[] {
  const out: { from: number; to: number; name: string }[] = [];
  TAG_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = TAG_RE.exec(line))) {
    // 純數字不是標籤（Obsidian 也不認）
    if (/^\d+$/.test(m[1])) continue;
    out.push({ from: m.index, to: m.index + m[0].length, name: m[1] });
  }
  return out;
}
