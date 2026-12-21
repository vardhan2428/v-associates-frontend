
import Link from "next/link";
import {
  Plus,
  Building2,
  Users,
  ClipboardList,
  ArrowUpRight,
} from "lucide-react";

const quickActions = [
  {
    title: "Add Property",
    description: "Create a new property listing",
    href: "/admin/properties/new",
    icon: Plus,
    primary: true,
  },
  {
    title: "View Properties",
    description: "Manage your property listings",
    href: "/admin/properties",
    icon: Building2,
  },
  {
    title: "View Enquiries",
    description: "Manage customer enquiries",
    href: "/admin/enquiries",
    icon: Users,
  },
  {
    title: "Requirements",
    description: "Review customer requirements",
    href: "/admin/requirements",
    icon: ClipboardList,
  },
];

export default function DashboardQuickActions() {
  return (
    <section>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-primary">
          Quick Actions
        </h3>
        <p className="mt-1 text-sm text-muted">
          Frequently used management actions.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {quickActions.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              key={action.title}
              href={action.href}
              className={`group flex items-center gap-4 rounded-xl border p-4 transition ${
                action.primary
                  ? "border-brand-green/20 bg-brand-green/5 hover:bg-brand-green/10"
                  : "border-border bg-surface hover:border-brand-green/30 hover:shadow-sm"
              }`}
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                  action.primary
                    ? "bg-brand-green text-white"
                    : "bg-background text-primary group-hover:text-brand-green"
                }`}
              >
                <Icon size={21} />
              </div>

              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-semibold text-primary">
                  {action.title}
                </h4>
                <p className="mt-1 text-xs text-muted">
                  {action.description}
                </p>
              </div>

              <ArrowUpRight
                size={17}
                className="shrink-0 text-muted transition group-hover:text-brand-green"
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
