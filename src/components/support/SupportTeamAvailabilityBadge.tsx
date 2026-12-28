import type { SupportTeamMemberAvailability } from "../../types/supportTeam";

interface SupportTeamAvailabilityBadgeProps {
  status?: SupportTeamMemberAvailability;
}

const getBadgeClass = (
  status: SupportTeamMemberAvailability = "OFFLINE"
): string => {
  switch (status) {
    case "AVAILABLE":
      return "myn-sup-avail myn-sup-avail--teal";
    case "BUSY":
      return "myn-sup-avail myn-sup-avail--amber";
    case "AWAY":
      return "myn-sup-avail myn-sup-avail--info";
    case "ON_LEAVE":
      return "myn-sup-avail myn-sup-avail--dark";
    case "OFFLINE":
    default:
      return "myn-sup-avail";
  }
};

const formatStatus = (
  status: SupportTeamMemberAvailability = "OFFLINE"
): string => {
  return status
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
};

const SupportTeamAvailabilityBadge = ({
  status = "OFFLINE",
}: SupportTeamAvailabilityBadgeProps) => {
  return (
    <span className={getBadgeClass(status)}>
      <span className="myn-sup-avail-dot" aria-hidden="true" />
      <span>{formatStatus(status)}</span>
    </span>
  );
};

export default SupportTeamAvailabilityBadge;