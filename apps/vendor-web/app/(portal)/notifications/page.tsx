import type { Metadata } from "next";
import { NotificationCenter } from "@/components/notifications/NotificationCenter";
import { PortalPageHeader } from "@/components/portal/PortalPageHeader";

export const metadata: Metadata = {
  title: "Notifications",
  description: "Vendor notification history."
};

export default function NotificationsPage() {
  return (
    <>
      <PortalPageHeader
        title="Notifications"
        description="Review your vendor notifications and mark items as read."
      />
      <NotificationCenter />
    </>
  );
}
