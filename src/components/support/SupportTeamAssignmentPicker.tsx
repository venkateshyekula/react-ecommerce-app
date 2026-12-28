import { useEffect, useMemo, useState } from "react";
import ResponsiveDropdown from "../common/ResponsiveDropdown";
import { supportTeamService } from "../../services/supportTeamService";
import type { SupportEscalationTeam } from "../../types/supportEscalation";
import type { SupportTeamMember } from "../../types/supportTeam";
import { deriveMemberAvailability } from "../../utils/supportTeamMetricsUtils";
import SupportTeamAvailabilityBadge from "./SupportTeamAvailabilityBadge";

interface SupportTeamAssignmentPickerProps {
  teamCode: SupportEscalationTeam;
  selectedUserId?: string | null;
  disabled?: boolean;
  onSelectMember: (member: SupportTeamMember | null) => void;
}

const SupportTeamAssignmentPicker = ({
  teamCode,
  selectedUserId,
  disabled = false,
  onSelectMember,
}: SupportTeamAssignmentPickerProps) => {
  const [members, setMembers] = useState<SupportTeamMember[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    const loadMembers = async (): Promise<void> => {
      try {
        setIsLoading(true);
        const data = await supportTeamService.getMembersByTeamCode(teamCode);
        setMembers(data);
      } catch {
        setMembers([]);
      } finally {
        setIsLoading(false);
      }
    };

    void loadMembers();
  }, [teamCode]);

  const memberOptions = useMemo(
    () => [
      {
        value: "",
        label: isLoading ? "Loading team members..." : "Select team member",
      },
      ...members.map((member) => ({
        value: member.userId,
        label: `${member.name} · ${member.role} · ${deriveMemberAvailability(
          member
        )} · ${member.activeEscalationCount ?? 0}/${
          member.maxEscalationCapacity ?? 5
        }`,
      })),
    ],
    [isLoading, members]
  );

  const handleMemberChange = (memberUserId: string): void => {
    if (!memberUserId) {
      onSelectMember(null);
      return;
    }

    const selectedMember = members.find(
      (member) => member.userId === memberUserId
    );
    onSelectMember(selectedMember ?? null);
  };

  return (
    <div className="myn-sup-picker">
      <label className="myn-sup-label">Assign Team Member</label>

      {disabled || isLoading ? (
        <div className="myn-sup-input" style={{ display: "flex", alignItems: "center", color: "#7e818c" }}>
          {isLoading ? "Loading team members..." : "Assignment disabled"}
        </div>
      ) : (
        <ResponsiveDropdown
          options={memberOptions}
          value={selectedUserId ?? ""}
          onChange={handleMemberChange}
          placeholder="Select team member"
        />
      )}

      {members.length > 0 ? (
        <div className="myn-sup-picker-list">
          {members.map((member) => {
            const availability = deriveMemberAvailability(member);

            return (
              <div className="myn-sup-picker-row" key={member.id}>
                <div>
                  <strong>{member.name}</strong>
                  <small>
                    {member.role} · {member.activeEscalationCount ?? 0}/
                    {member.maxEscalationCapacity ?? 5} active
                  </small>
                </div>

                <SupportTeamAvailabilityBadge status={availability} />
              </div>
            );
          })}
        </div>
      ) : null}

      {members.length === 0 && !isLoading ? (
        <div className="myn-sup-picker-empty">
          No active members found for this team.
        </div>
      ) : null}
    </div>
  );
};

export default SupportTeamAssignmentPicker;