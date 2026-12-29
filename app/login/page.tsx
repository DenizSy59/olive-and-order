import { redirect } from "next/navigation";

// Logging in is on the start page; old links to /login still arrive there.
export default function LoginPage() {
  redirect("/");
}
