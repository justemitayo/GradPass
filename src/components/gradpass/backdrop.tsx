/** Clean white page backdrop (dark mode uses the semantic --background token). */
export function Backdrop() {
  return <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-background" />;
}
