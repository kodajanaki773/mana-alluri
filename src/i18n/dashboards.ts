export type DashboardLanguage = "te" | "en" | "hi";
export type DashboardRole = "public" | "officer" | "admin";

interface DashboardCopy {
  title: string;
  noAuth: string;
  public: string;
  officer: string;
  admin: string;
}

export const dashboardCopy: Record<DashboardLanguage, DashboardCopy> = {
  te: {
    title: "డాష్‌బోర్డ్",
    noAuth: "ప్రవేశ ప్రమాణీకరణ సేవ అనుసంధానించబడలేదు. ఈ పేజీ నిజమైన ఖాతా లేదా పరిపాలనా డేటాను చూపదు.",
    public: "ప్రజా డాష్‌బోర్డ్",
    officer: "అధికారుల డాష్‌బోర్డ్",
    admin: "నిర్వాహక డాష్‌బోర్డ్",
  },
  en: {
    title: "Dashboard",
    noAuth: "Authentication is not configured. This page does not show real account or administrative data.",
    public: "Public Dashboard",
    officer: "Officer Dashboard",
    admin: "Admin Dashboard",
  },
  hi: {
    title: "डैशबोर्ड",
    noAuth: "प्रमाणीकरण कॉन्फ़िगर नहीं है। यह पृष्ठ वास्तविक खाता या प्रशासनिक डेटा नहीं दिखाता।",
    public: "सार्वजनिक डैशबोर्ड",
    officer: "अधिकारी डैशबोर्ड",
    admin: "व्यवस्थापक डैशबोर्ड",
  },
};
