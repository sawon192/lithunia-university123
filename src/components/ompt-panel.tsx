import { Calculator, ShieldCheck } from "lucide-react";
import { getOmpt, omptStatusLabels, omptVersionLabel, requiresOmpt } from "@/lib/ompt";

/**
 * OMPT requirement panel for an institution profile. Renders from the single
 * shared OMPT table (src/lib/ompt.ts) — the same table behind the directory
 * filter and the eligibility engine, so the three can never disagree.
 */
export function OmptPanel({ slug }: { slug: string }) {
  const ompt = getOmpt(slug);
  const versions = omptVersionLabel(ompt.versions);

  return (
    <section id="ompt-panel" className="ompt-panel" aria-labelledby="ompt-panel-title">
      <div className="ompt-panel-head">
        <h3 id="ompt-panel-title"><Calculator size={18} /> OMPT entrance requirement</h3>
        <span className={`ompt-panel-badge ompt-${ompt.status}`}>{omptStatusLabels[ompt.status]}</span>
      </div>

      <div className="ompt-panel-grid">
        <div className="ompt-cell">
          <span>Published obligation</span>
          <strong>
            {ompt.status === "required" ? "Required" : ompt.status === "programme" ? "By programme" : ompt.status === "not-applicable" ? "Not applicable" : "Not mentioned"}
          </strong>
        </div>
        <div className="ompt-cell">
          <span>Version(s) named</span>
          <strong>{versions ?? "Not published"}</strong>
        </div>
        <div className="ompt-cell">
          <span>Minimum score</span>
          <strong>{ompt.minimumPercent !== undefined ? `${ompt.minimumPercent}% (lowest published)` : "Not published"}</strong>
        </div>
        <div className="ompt-cell">
          <span>Published alternative</span>
          <strong>{ompt.alternative ?? "None published"}</strong>
        </div>
      </div>

      <p className="ompt-panel-note">{ompt.note}</p>

      {ompt.exemptProgrammes && ompt.exemptProgrammes.length > 0 && (
        <div className="ompt-panel-exempt">
          <h4>No OMPT needed for these programmes</h4>
          {ompt.listIncomplete ? (
            <>
              <p>
                Each of these was checked on <strong>its own programme page</strong>, which sets out the
                programme&rsquo;s requirements and states no OMPT condition. This institution&rsquo;s
                programmes otherwise differ a lot, so these are the individually verified ones.
              </p>
              <p className="ompt-panel-caution">
                <strong>Do not read a missing programme as exempt.</strong> {ompt.listIncomplete}
              </p>
            </>
          ) : (
            <p>
              The institution publishes these as <strong>&ldquo;NOT REQUIRED&rdquo;</strong> on its own OMPT
              chart — a stated exemption, not silence. All other programmes on the same chart do require a
              test.
            </p>
          )}
          <ul>
            {ompt.exemptProgrammes.slice(0, 3).map((programme) => (
              <li key={programme}>{programme}</li>
            ))}
          </ul>
          {ompt.exemptProgrammes.length > 3 && (
            <details className="ompt-exempt-details">
              <summary>Show all {ompt.exemptProgrammes.length} exempt programmes</summary>
              <ul>
                {ompt.exemptProgrammes.slice(3).map((programme) => (
                  <li key={programme}>{programme}</li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}

      <div className="ompt-panel-foot">
        <ShieldCheck size={15} />
        <span>
          {requiresOmpt(ompt)
            ? ompt.listIncomplete
              ? "Most programmes here publish an OMPT requirement and the version differs by programme. Only the programmes listed above were verified individually as exempt — check your own programme page before buying a test."
              : ompt.exemptProgrammes && ompt.exemptProgrammes.length > 0
                ? "OMPT is a published obligation on most programmes here, but not on the ones listed above. Confirm the exact programme row before buying a test — the chart is programme by programme."
                : "OMPT is a published obligation here. Book early — results take several working days, and some institutions cap attempts or set an early test deadline."
            : ompt.status === "not-applicable"
              ? "This institution has no Bachelor's or Master's intake of its own."
              : "No OMPT obligation is published on the consulted pages. That silence is recorded as unconfirmed, never as a formal exemption — ask admissions in writing before relying on it."}
        </span>
      </div>
    </section>
  );
}
