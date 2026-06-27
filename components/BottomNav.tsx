import Link from "next/link";

const TABS = [
  { href: "/dashboard", label: "Home" },
  { href: "/transactions", label: "Activity" },
  { href: "/connect", label: "Inbox" },
];

export default function BottomNav({ active }: { active: string }) {
  return (
    <nav className="nav">
      <div className="inner">
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} className={t.href === active ? "active" : ""}>
            {t.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
