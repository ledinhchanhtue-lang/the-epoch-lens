export type PostResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

/** Gửi JSON tới API của site; gom mọi lỗi (mạng, server) thành thông điệp tiếng Việt dễ hiểu. */
export async function postJson<T = unknown>(url: string, body: unknown): Promise<PostResult<T>> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok)
      return {
        ok: false,
        error: json.error ?? "Máy chủ chưa xử lý được yêu cầu. Thử lại sau ít phút.",
        fieldErrors: json.fieldErrors,
      };
    return { ok: true, data: json as T };
  } catch {
    return { ok: false, error: "Không kết nối được. Kiểm tra mạng rồi bấm gửi lại — thông tin bạn nhập vẫn còn." };
  }
}
