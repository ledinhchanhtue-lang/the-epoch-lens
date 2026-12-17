import { Fragment, type ReactNode } from "react";

/**
 * Hiển thị phần thân MDX ở dạng markdown cơ bản: đoạn văn, ## tiêu đề, > trích dẫn, **đậm**, *nghiêng*.
 * Đủ cho Storyteller's Note và bài câu chuyện; khi cần component MDX đầy đủ sẽ thay bằng trình biên dịch MDX.
 */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export function StoryBody({ body, className = "" }: { body: string; className?: string }) {
  // Dòng "## tiêu đề" luôn là một khối riêng, kể cả khi đoạn văn viết sát ngay dòng dưới
  const blocks = body
    .replace(/^(##\s.*)$/gm, "\n$1\n")
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);
  return (
    <div className={`prose-story ${className}`}>
      {blocks.map((b, i) => {
        if (b.startsWith("## ")) return <h2 key={i}>{inline(b.slice(3))}</h2>;
        if (b.startsWith(">"))
          return <blockquote key={i}>{inline(b.replace(/^>\s?/gm, "").replace(/\n/g, " "))}</blockquote>;
        return <p key={i}>{inline(b.replace(/\n/g, " "))}</p>;
      })}
    </div>
  );
}
