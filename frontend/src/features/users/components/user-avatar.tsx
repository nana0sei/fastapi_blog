import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { User } from "@/lib/entities/user";
import { initials } from "@/lib/utils";
import defaultAvatar from "@/assets/default.jpg";

// Uploaded pictures are absolute S3 URLs. Without one, `img_path` is a
// placeholder path the API doesn't serve, so use the bundled default instead.
function avatarSrc(user: User) {
  return user.img_file ? user.img_path : defaultAvatar.src;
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
      <AvatarImage src={avatarSrc(user)} alt="" />
      {/* Shown until the image loads, or if it fails (e.g. it's missing from S3) */}
      <AvatarFallback className="font-medium">
        {initials(user.username)}
      </AvatarFallback>
    </Avatar>
  );
}
