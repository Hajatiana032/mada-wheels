import { Suspense } from "react";
import LoginForm from "./components/login-form";

export default async function Login() {
  return (
    <Suspense fallback={<div className="loading loading-infinity" />}>
      <LoginForm />
    </Suspense>
  );
}
