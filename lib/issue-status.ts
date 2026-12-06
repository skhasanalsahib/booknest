export type DueStatus = {
  variant: "neutral" | "warning" | "danger";
  label: string;
};

export function getDueStatus(daysUntilDue: number): DueStatus {
  if (daysUntilDue < 0) {
    const daysLate = Math.abs(daysUntilDue);
    return {
      variant: "danger",
      label: `${daysLate} ${daysLate === 1 ? "day" : "days"} overdue`,
    };
  }

  if (daysUntilDue === 0) {
    return { variant: "warning", label: "Due today" };
  }

  return {
    variant: "neutral",
    label: `Due in ${daysUntilDue} ${daysUntilDue === 1 ? "day" : "days"}`,
  };
}
