import { MainLayout } from "@/components/layout/main-layout"
import { RSSManagement } from "@/components/rss/rss-management-api"

export default function RSSPage() {
  return (
    <MainLayout>
      <RSSManagement />
    </MainLayout>
  )
}