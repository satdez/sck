import { Flow } from "./flow";
import s from "./flow.module.css";

// Internal explainer: the core product flow, nothing else.
export const metadata = {
  title: "Product flow · Solo",
  robots: { index: false, follow: false },
};

export default function FlowchartPage() {
  return (
    <main className={s.page}>
      <h1 className={s.h1}>Product flow</h1>
      <Flow />
    </main>
  );
}
