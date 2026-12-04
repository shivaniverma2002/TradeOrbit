import type { Metadata } from "next";
import { NotificationList } from "@/components/notifications/NotificationList";
import { PortalPageHeader } from "@/components/portal/PortalPageHeader";

export const metadata: Metadata = {
  title: "Notifications",
  description: "Static sample vendor notification preview."
};

export default function NotificationsPage() {
  return (
    <>
      <PortalPageHeader
        title="Notifications"
        description="A static demo inbox for layout review. Items are not delivered in real time and are not connected to marketplace events."
      />
      <NotificationList />
    </>
  );
}
