/** Điều hướng bằng phần # của địa chỉ, nhờ vậy nút quay lại của điện thoại hoạt động. */
let render = () => {};
export const onNavigate = handler => { render = handler; };
export const refresh = () => render();

export function currentRoute() {
  const [name, ...rest] = (location.hash.slice(1) || 'home').split('-');
  return { name, param: rest.join('-') || null };
}
export const currentHash = () => location.hash.slice(1) || 'home';
export function go(hash) {
  if (currentHash() === hash) refresh();
  else location.hash = hash;
}
