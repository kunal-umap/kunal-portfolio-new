/**
 * Shown while a design's code chunk downloads. Uses the same CSS as the initial loader in
 * index.html, including its 300 ms delay — a fast switch shows nothing at all.
 */
export function PageLoader() {
  return (
    <div className="app-loader" role="status" aria-label="Loading">
      <span className="app-loader__mark">ku</span>
    </div>
  );
}
