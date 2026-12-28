import type { SupportEscalationTeam } from "../../types/supportEscalation";
import { getSupportResolutionPlaybook } from "../../utils/supportResolutionPlaybookUtils";

interface SupportEscalationResolutionGuideProps {
  team: SupportEscalationTeam;
}

const SupportEscalationResolutionGuide = ({
  team,
}: SupportEscalationResolutionGuideProps) => {
  const playbook = getSupportResolutionPlaybook(team);

  return (
    <div className="myn-sup-guide">
      <div className="myn-sup-guide-head">
        <div>
          <h4 className="myn-sup-guide-title">{playbook.title}</h4>
          <p className="myn-sup-guide-sub">{playbook.summary}</p>
        </div>

        <span className="myn-sup-pill">Playbook</span>
      </div>

      <div className="myn-sup-guide-grid">
        <div>
          <h5 className="myn-sup-guide-heading">Checklist</h5>
          <ol className="myn-sup-guide-list">
            {playbook.checklist.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </div>

        <div>
          <h5 className="myn-sup-guide-heading">Recommended Outcomes</h5>
          <ul className="myn-sup-guide-list">
            {playbook.recommendedOutcomes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <div className="myn-sup-guide-hint">
            <strong>Resolution note hint:</strong>{" "}
            {playbook.resolutionNoteHint}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupportEscalationResolutionGuide;