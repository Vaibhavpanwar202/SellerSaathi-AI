
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import Sidebar from "@/components/dashboard/Sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (!user.sellerId) {
    redirect("/login");
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        background: "#f5f7fb",
        color: "#172033",
      }}
    >
      <Sidebar
        businessName={user.businessName || "My Business"}
        userName={user.name}
      />
      <main
        style={{
          flex: 1,
          minWidth: 0,
          padding: "28px",
          overflowX: "hidden",
        }}
      >
        {children}
      </main>
    </div>
  );
}
