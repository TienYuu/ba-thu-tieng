const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escape = text => String(text ?? '').replace(/[&<>"']/g, char => ENTITIES[char]);

/** Dấu dùng trong dữ liệu bài học: **đậm**, ~chữ phụ~, ^chữ viết tay^, xuống dòng. Mọi HTML khác đều bị vô hiệu. */
export const rich = text => escape(text)
  .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
  .replace(/~(.+?)~/g, '<span class="dim">$1</span>')
  .replace(/\^(.+?)\^/g, '<span class="hand">$1</span>')
  .replace(/\n/g, '<br>');

const kebab = name => name.replace(/[A-Z]/g, char => `-${char.toLowerCase()}`);
/** { act: 'tab', value: 1 } thành data-act="tab" data-value="1". Bỏ qua giá trị rỗng. */
export const dataset = values => Object.entries(values)
  .filter(([, value]) => value !== undefined && value !== null && value !== false)
  .map(([name, value]) => ` data-${kebab(name)}="${escape(value)}"`).join('');
