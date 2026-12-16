import { isAuthConfigured, isGoogleConfigured, isEmailConfigured } from "@/lib/auth-config";
import LoginExperience from "./LoginExperience";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return <LoginExperience configured={isAuthConfigured(process.env)} googleEnabled={isGoogleConfigured(process.env)} emailEnabled={isEmailConfigured(process.env)} />;
}
