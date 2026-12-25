import CaptainHome from "../components/CaptainHome";
import UserHome from "../components/UserHome";
import { useAuth } from "../hooks/useAuth";

export default function Home() {
  const { session } = useAuth();
  return session?.user.role === "captain" ? <CaptainHome /> : <UserHome />;
}
