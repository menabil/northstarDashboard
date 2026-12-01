import Link from "next/link";

const features = [
  { number: "01", title: "See the full picture", description: "Bring sales, customers and products together in one clear workspace.", mark: "◫" },
  { number: "02", title: "Understand your growth", description: "Follow revenue trends and find out which channels are working.", mark: "↗" },
  { number: "03", title: "Stay close to customers", description: "Keep customer activity and order history easy to find.", mark: "♙" },
];

function Brand() {
  return <Link className="brand landing-brand" href="/"><span className="brand-mark"><span/><span/><span/><span/></span><span>northstar</span></Link>;
}

export const metadata = {
  title: "Northstar | Your business, in focus",
  description: "A clear view of your sales, customers and business growth.",
};

export default function LandingPage() {
  return <main className="landing-page">
    <header className="landing-header"><Brand/><nav><a href="#features">Features</a><Link href="/help">Help center</Link></nav><div className="landing-header-actions"><Link className="landing-signin" href="/login">Sign in</Link><Link className="button button-primary landing-cta" href="/register">Get started <span>↗</span></Link></div></header>
    <section className="landing-hero"><div className="landing-copy"><span className="landing-eyebrow"><i/> BUSINESS DASHBOARD</span><h1>Your business,<br/><em>in focus.</em></h1><p>Understand your numbers, follow your growth, and make your next move with confidence.</p><div className="landing-actions"><Link className="button button-primary" href="/register">Create your account <span>↗</span></Link><Link className="landing-secondary" href="#features">Explore features <span>→</span></Link></div><div className="landing-trust"><span className="landing-avatars"><i>J</i><i>M</i><i>A</i></span><span>One clear view of what moves your business forward.</span></div></div>
      <div className="landing-preview"><div className="landing-preview-glow"/><div className="landing-preview-window"><div className="preview-window-top"><Brand/><span><i/> DASHBOARD PREVIEW</span></div><div className="preview-window-title"><div><small>YOUR STORE AT A GLANCE</small><strong>Store overview</strong></div><span>Last 30 days⌄</span></div><div className="preview-metrics"><div><small>Total revenue</small><strong>$48,294</strong><em>↗ 12.8%</em></div><div><small>Total orders</small><strong>1,284</strong><em>↗ 8.2%</em></div></div><div className="preview-window-chart"><div className="preview-chart-label"><span>Revenue over time</span><strong>$48.3k</strong></div><div className="landing-bars">{[34,48,42,62,54,72,60,82,66,91,72,100,79,88,65,94,76,86,63,98].map((height,index)=><i key={index} style={{height:`${height}%`}}/>)}</div><div className="landing-chart-axis"><span>OCT 01</span><span>OCT 10</span><span>OCT 20</span><span>OCT 29</span></div></div></div><div className="landing-float-card"><span>↗</span><div><small>Customer growth</small><strong>+18.4%</strong></div></div></div>
    </section>
    <section className="landing-proof"><div><strong>One simple workspace</strong><span>Everything important, easy to find.</span></div><div><strong>Clear business insights</strong><span>Know what’s changing and why.</span></div><div><strong>Built to grow with you</strong><span>Start small. Keep moving forward.</span></div></section>
    <section className="landing-features" id="features"><div className="landing-section-heading"><span className="landing-eyebrow">A CLEARER WAY TO WORK</span><h2>Less guessing.<br/><em>More forward.</em></h2><p>Northstar turns your store activity into a simple view of what matters.</p></div><div className="landing-feature-grid">{features.map((feature)=><article className="landing-feature" key={feature.number}><span className="landing-feature-mark">{feature.mark}</span><small>{feature.number}</small><h3>{feature.title}</h3><p>{feature.description}</p><Link href="/register">Get started <span>↗</span></Link></article>)}</div></section>
    <section className="landing-bottom-cta"><div><span className="landing-eyebrow">READY WHEN YOU ARE</span><h2>Make room for your next big move.</h2></div><Link className="button button-primary" href="/register">Create your account <span>↗</span></Link></section>
    <footer className="landing-footer"><Brand/><span>© 2026 Northstar Inc.</span><div><Link href="/login">Sign in</Link><Link href="/help">Help center</Link></div></footer>
  </main>;
}
