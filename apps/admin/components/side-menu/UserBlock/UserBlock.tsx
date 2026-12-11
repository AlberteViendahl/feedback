import { Icon } from "@/components/Icons/Icon";
import { UserAvatar } from "@/components/UserAvatar/UserAvatar";
import { signOut } from "@/lib/auth/sign-out";
import type { AdminUser } from "@/lib/types";

type UserBlockProps = {
  user: AdminUser;
  workspaceName: string;
};

export function UserBlock({ user, workspaceName }: UserBlockProps) {
  return (
    <div className="user-block">
      <UserAvatar name={user.name} />
      <div className="min-w-0">
        <p className="user-block__name truncate-line">{user.name}</p>
        <p className="text-meta truncate-line">
          {user.role} · {workspaceName}
        </p>
      </div>
      <button type="button" className="user-block__logout" aria-label="Log ud" onClick={signOut}>
        <Icon name="logout" />
      </button>
    </div>
  );
}
