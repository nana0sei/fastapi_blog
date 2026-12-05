import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { apiAssetUrl } from "@/lib/api-client";
import type { User } from "@/lib/entities/user";
import { initials } from "@/lib/utils";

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
      <AvatarImage src={apiAssetUrl(user.img_path)} alt="" />
      {/* Shown until the image loads, or if it fails (e.g. /static isn't mounted yet) */}
      <AvatarFallback className="font-medium">
        {initials(user.username)}
      </AvatarFallback>
    </Avatar>
  );
}
