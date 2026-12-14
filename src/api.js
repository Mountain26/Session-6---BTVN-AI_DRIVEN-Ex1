export async function api(path, options) {
  let response;
  try { response = await fetch(`/api${path}`, options); }
  catch { throw new Error('Không thể kết nối máy chủ. Vui lòng thử lại.'); }
  let result;
  try { result = await response.json(); }
  catch { throw new Error('Không tải được dữ liệu từ máy chủ. Vui lòng thử lại.'); }
  if (!response.ok) throw new Error(result.error || 'Có lỗi xảy ra. Vui lòng thử lại.');
  return result;
}
export const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};
export const formatDate = (date) => date ? date.split('-').reverse().join('/') : 'Chưa chọn ngày';
