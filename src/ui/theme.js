/** Màu của từng ngôn ngữ lấy từ data/<mã>/language.json. */
export function applyLanguageColors(languages) {
  const style = document.createElement('style');
  style.textContent = languages.map(({ meta }) => `.${meta.id}{--lang:${meta.color};--on-lang:${meta.onColor}}`).join('');
  document.head.append(style);
}
