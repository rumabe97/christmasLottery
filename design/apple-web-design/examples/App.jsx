// React / Next.js adapter. Same markup as index.html; only syntax changes.
// Import the stylesheet once at the app root: import "apple-web-design/assets/css/index.css";
export default function Hero() {
  return (
    <section className="section section--large">
      <div className="container reading stack--8">
        <div className="stack--4">
          <p className="text-eyebrow">Invoicing</p>
          <h1 className="text-display">Get paid without chasing.</h1>
          <p className="text-title-3 text-regular text-secondary">
            Send an invoice in under a minute. Reminders go out on their own.
          </p>
        </div>
        <div className="cluster">
          <a className="button button--primary" href="/signup">Start free</a>
          <a className="button button--secondary" href="/pricing">See pricing</a>
        </div>
      </div>
    </section>
  );
}
