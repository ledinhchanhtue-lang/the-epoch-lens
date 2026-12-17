import Image from "next/image";
import type { Media as MediaT } from "@/lib/content/schema";

/** Khung media có tỷ lệ cố định: ảnh dùng next/image (SVG tự bỏ qua tối ưu), video tắt tiếng có poster. */
export function Media({
  media,
  ratio = "aspect-[4/5]",
  sizes = "100vw",
  priority = false,
  className = "",
  imgClassName = "",
  controls = false,
}: {
  media: Pick<MediaT, "type" | "src" | "alt" | "poster">;
  ratio?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  controls?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden bg-surface ${ratio} ${className}`}>
      {media.type === "video" ? (
        <video
          src={media.src}
          poster={media.poster}
          aria-label={media.alt}
          className={`absolute inset-0 size-full object-cover ${imgClassName}`}
          controls={controls}
          muted={!controls}
          playsInline
          preload="metadata"
        />
      ) : (
        <Image
          src={media.src}
          alt={media.alt}
          fill
          sizes={sizes}
          priority={priority}
          className={`object-cover ${imgClassName}`}
        />
      )}
    </div>
  );
}
