export const metadata = { title: "Research & Data" };

export default function ResearchPage() {
  return (
    <>
      <section className="page-hero">
        <div className="wrap narrow">
          <div className="eyebrow">Research & Data</div>
          <h1 className="page-title">Claims meet evidence.</h1>
          <p>A research library for studies, public datasets, original reports, policy analysis, and claim-vs-evidence breakdowns about men&apos;s lives.</p>
        </div>
      </section>
      <section>
        <div className="wrap research-grid">
          <div className="research-card"><span>01</span><h2>Claim vs. Evidence</h2><p>Trace viral claims back to their source, methodology, limitations, and competing evidence.</p></div>
          <div className="research-card"><span>02</span><h2>Men&apos;s Statistics</h2><p>Future dashboards for education, work, marriage, fatherhood, health, crime, and economic outcomes.</p></div>
          <div className="research-card"><span>03</span><h2>Original Reports</h2><p>Long-form research products designed for citation, discussion, and premium membership value.</p></div>
        </div>
      </section>
    </>
  );
}
