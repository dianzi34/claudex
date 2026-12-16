-- Template ids are unique per team, not globally (matches TeamRepository).
ALTER TABLE "ChecklistTemplate" DROP CONSTRAINT "ChecklistTemplate_pkey",
ADD CONSTRAINT "ChecklistTemplate_pkey" PRIMARY KEY ("teamId", "id");
