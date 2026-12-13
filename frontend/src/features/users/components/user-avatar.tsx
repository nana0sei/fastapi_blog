import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { apiAssetUrl } from "@/lib/api-client";
import type { User } from "@/lib/entities/user";
import { initials } from "@/lib/utils";
import defaultAvatar from "@/assets/default.jpg";

// The backend returns a ".../default.jpg" path for users who haven't uploaded a picture
function isDefaultImg(imgPath: string) {
  return /(^|\/)default\.[a-z]+$/i.test(imgPath);
}

function avatarSrc(imgPath: string | null | undefined) {
  if (!imgPath || isDefaultImg(imgPath)) return defaultAvatar.src;
  return apiAssetUrl(imgPath);
}

export function UserAvatar({
  user,
  size,
  className,
}: {
  user: User;
  size?: "default" | "sm" | "lg";
  className?: string;
}) {
  return (
    <Avatar size={size} className={className}>
      <AvatarImage src={avatarSrc(user.img_path)} alt="" />
      {/* Shown until the image loads, or if it fails (e.g. /media isn't mounted yet) */}
      <AvatarFallback className="font-medium">
        {initials(user.username)}
      </AvatarFallback>
    </Avatar>
  );
}
