import { RealRailsDashboard } from "@/app/components/real-rails-dashboard";

export default function Home() {
  // Force rebuild to pick up NEXT_PUBLIC_API_URL env var
  return <RealRailsDashboard />;
}
