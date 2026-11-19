import { styles } from "./style.js";

export function mountStyle(doc, signal) {
  if (signal.aborted) return () => {};
  const style = doc.createElement("style");
  style.dataset.squareTabClose = doc.defaultView?.bbDesktop?.browser ? "native" : "";
  style.textContent = styles;
  doc.head.append(style);
  const dispose = () => {
    style.remove();
    signal.removeEventListener("abort", dispose);
  };
  signal.addEventListener("abort", dispose, { once: true });
  return dispose;
}
