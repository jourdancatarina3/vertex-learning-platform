import { BellIcon, UserIcon } from "@/components/ui/icons";
import { Logo } from "@/components/ui/logo";
import { NavLink } from "@/components/ui/nav-link";

type Section = "courses" | "my-learning";

const navItems: { section: Section; label: string; href: string }[] = [
  { section: "courses", label: "Courses", href: "/courses" },
  { section: "my-learning", label: "My Learning", href: "/my-learning" },
];

/**
 * Site header for learner pages. The bell is presentational (no notifications
 * backend), and the avatar is a placeholder until Clerk provides the user.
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
          <span className="grid size-10 place-items-center rounded-full border border-line bg-neutral-100 text-neutral-500 sm:size-12.5">
            <UserIcon size={22} strokeWidth={1.75} />
          </span>
        </div>
      </div>
    </header>
  );
}
