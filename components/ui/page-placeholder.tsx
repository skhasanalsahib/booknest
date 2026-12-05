import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

export function PagePlaceholder({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <Card className="overflow-hidden">
      <EmptyState
        icon={<Icon aria-hidden="true" />}
        title={title}
        description={description}
        action={<Badge variant="primary">Coming in the next phase</Badge>}
        className="py-20"
      />
    </Card>
  );
}
