import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function Home() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const role = session.user.role;
  if (role === "ADMIN") redirect("/admin/dashboard");
  if (role === "COBRADOR") redirect("/cobrador/dashboard");
  if (role === "CLIENTE") redirect("/cliente/dashboard");

  redirect("/login");
}
