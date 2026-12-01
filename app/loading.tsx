// Branded splash shown while a route's server content streams in (first load and navigations).
export default function Loading() {
  return (
    <div className="splash" role="status" aria-label="Loading">
      <object data="/assets/loader.svg" type="image/svg+xml" className="splash__mark" aria-hidden="true" tabIndex={-1} />
    </div>
  );
}
