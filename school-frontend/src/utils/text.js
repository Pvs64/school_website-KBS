const EMOJI_REGEX = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|[\u2600-\u27BF]|\uFE0F|\u200D)/gu;

export const stripEmojis = (value) => {
  if (typeof value !== 'string') return '';
  return value.replace(EMOJI_REGEX, '').replace(/[ \t]{2,}/g, ' ').trim();
};
