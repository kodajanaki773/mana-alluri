import { useParams } from "react-router-dom";
import { dashboardCopy, type DashboardLanguage, type DashboardRole } from "../i18n/dashboards";
import GrievanceAdminDashboard from "./GrievanceAdminDashboard";

export default function DashboardsPage({ language, dashboardRole }: { language: DashboardLanguage; dashboardRole?: DashboardRole }) {
  const { role: routeRole } = useParams();
  const role = dashboardRole ?? (routeRole === "officer" || routeRole === "admin" ? routeRole : "public");
  const copy = dashboardCopy[language];
  const title = role === "public" ? copy.public : role === "officer" ? copy.officer : copy.admin;

  if (role === "admin") return <GrievanceAdminDashboard language={language} />;

  return (
    <main className="dashboards-page" id="main-content">
      <header className="dashboards-heading">
        <p className="section-kicker">{copy.title}</p>
        <h1>{title}</h1>
        <p>{copy.noAuth}</p>
      </header>
    </main>
  );
}
