import AppShell from "@/components/app-shell";
import { cookies } from "next/headers";

const SIDEBAR_COOKIE_NAME = "sidebar_state";

export default async function PersistedAppShell({ children }: { children: React.ReactNode }) {
    const cookieStore = await cookies();
    const isOpen = cookieStore.get(SIDEBAR_COOKIE_NAME)?.value !== "false";

    return <AppShell defaultOpen={isOpen}>{children}</AppShell>;
}
