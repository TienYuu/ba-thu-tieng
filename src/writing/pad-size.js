import { CONFIG } from '../config.js';

const { maxSize, maxHeightShare } = CONFIG.pad;

/** Đặt khung viết thành hình vuông lớn nhất vừa bề ngang và không chiếm quá nhiều chiều cao màn hình. */
export function fitPad(box) {
  const wrapper = box.parentElement;
  wrapper.style.width = '';
  const size = Math.round(Math.min(maxSize, wrapper.clientWidth, innerHeight * maxHeightShare));
  wrapper.style.width = box.style.width = box.style.height = `${size}px`;
  return size;
}
