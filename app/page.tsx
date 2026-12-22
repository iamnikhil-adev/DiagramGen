import { ViewTransition } from "react";
import App from "@/components/App";

export default function Page() {
  return (
    <ViewTransition default="none" enter="page" exit="page">
      <App />
    </ViewTransition>
  );
}
