import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import { Suspense } from "react";
import { BellIcon, UserIcon } from "@/components/ui/icons";
import { Logo } from "@/components/ui/logo";
import { NavLink } from "@/components/ui/nav-link";
import { cn } from "@/lib/cn";

type Section = "courses" | "my-learning";

const navItems: { section: Section; label: string; href: string }[] = [
  { section: "courses", label: "Courses", href: "/courses" },
  { section: "my-learning", label: "My Learning", href: "/my-learning" },
];

const avatarSize = "size-10 sm:size-12.5";
const avatarCircle = cn(
  "grid place-items-center rounded-full border border-line bg-neutral-100 text-neutral-500",
  avatarSize,
);
const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400";

function AvatarPlaceholder() {
  return (
    <span className={avatarCircle}>
      <UserIcon size={22} strokeWidth={1.75} />
    </span>
  );
}

/**
 * The avatar slot. Signed out it keeps the mockup's placeholder circle and
 * opens Clerk's sign-in modal; signed in it is Clerk's user menu at the same
 * size. Auth is read on the server, so it streams inside Suspense with the
 * placeholder as fallback and the header never shifts.
 */
function AccountControl() {
  return (
    <Suspense fallback={<AvatarPlaceholder />}>
      <Show when="signed-out">
        <SignInButton mode="modal">
          <button
            type="button"
            aria-label="Sign in"
            className={cn(avatarCircle, "cursor-pointer transition-colors hover:text-neutral-700", focusRing)}
          >
            <UserIcon size={22} strokeWidth={1.75} />
          </button>
        </SignInButton>
      </Show>
      <Show when="signed-in">
        <div className={cn("grid place-items-center rounded-full bg-neutral-100", avatarSize)}>
          <UserButton
            appearance={{
              elements: {
                userButtonTrigger: cn("rounded-full", focusRing),
                avatarBox: avatarSize,
              },
            }}
          />
        </div>
      </Show>
    </Suspense>
  );
}

/**
 * Site header for learner pages. The bell is presentational (no notifications
 * backend); the avatar slot is the Clerk account control.
 */
export function SiteHeader({ active }: { active?: Section }) {
  return (
    <header className="border-b border-line">
      <div className="flex flex-wrap items-center px-4 pt-4 pb-3 sm:h-24 sm:flex-nowrap sm:pt-2 sm:pr-8 sm:pb-0 sm:pl-[41px]">
        <Logo size="md" href="/" />
        <nav
          aria-label="Main"
          className="order-last flex w-full items-center gap-8 pt-3 sm:order-none sm:ml-[57px] sm:w-auto sm:gap-10 sm:pt-0"
        >
          {navItems.map((item) => (
            <NavLink key={item.section} href={item.href} size="md" active={active === item.section}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <button
            type="button"
            aria-label="Notifications"
            className="grid size-10 place-items-center rounded-full text-neutral-700 transition-colors hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-400"
          >
            <BellIcon size={26} strokeWidth={1.5} />
          </button>
          <AccountControl />
        </div>
      </div>
    </header>
  );
}
