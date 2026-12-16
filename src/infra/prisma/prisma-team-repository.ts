import type { ChecklistTemplate, Member, TeamRepository } from "@/domain/ports";
import type { PrismaClient } from "@/infra/prisma/generated/client";

function toMember(row: {
  userId: string;
  teamId: string;
  name: string;
  role: Member["role"];
}): Member {
  return {
    userId: row.userId,
    teamId: row.teamId,
    name: row.name,
    role: row.role,
  };
}

function toTemplate(row: {
  id: string;
  teamId: string;
  name: string;
  items: string[];
}): ChecklistTemplate {
  return { id: row.id, teamId: row.teamId, name: row.name, items: row.items };
}

/**
 * TeamRepository on PostgreSQL (#44): memberships and checklist templates.
 * Missing team or user rows are created as placeholders (name = id).
 */
export class PrismaTeamRepository implements TeamRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async getMember(teamId: string, userId: string): Promise<Member | null> {
    const row = await this.prisma.membership.findUnique({
      where: { teamId_userId: { teamId, userId } },
    });
    return row ? toMember(row) : null;
  }

  async listMembers(teamId: string): Promise<readonly Member[]> {
    const rows = await this.prisma.membership.findMany({
      where: { teamId },
      orderBy: { name: "asc" },
    });
    return rows.map(toMember);
  }

  async saveMember(member: Member): Promise<Member> {
    const row = await this.prisma.$transaction(async (tx) => {
      await tx.team.upsert({
        where: { id: member.teamId },
        create: { id: member.teamId, name: member.teamId },
        update: {},
      });
      await tx.user.upsert({
        where: { id: member.userId },
        create: { id: member.userId, name: member.name },
        update: {},
      });
      return tx.membership.upsert({
        where: {
          teamId_userId: { teamId: member.teamId, userId: member.userId },
        },
        create: { ...member },
        update: { name: member.name, role: member.role },
      });
    });
    return toMember(row);
  }

  async listTemplates(teamId: string): Promise<readonly ChecklistTemplate[]> {
    const rows = await this.prisma.checklistTemplate.findMany({
      where: { teamId },
      orderBy: { name: "asc" },
    });
    return rows.map(toTemplate);
  }

  async saveTemplate(template: ChecklistTemplate): Promise<ChecklistTemplate> {
    const data = {
      teamId: template.teamId,
      name: template.name,
      items: [...template.items],
    };
    const row = await this.prisma.$transaction(async (tx) => {
      await tx.team.upsert({
        where: { id: template.teamId },
        create: { id: template.teamId, name: template.teamId },
        update: {},
      });
      return tx.checklistTemplate.upsert({
        where: { teamId_id: { teamId: template.teamId, id: template.id } },
        create: { id: template.id, ...data },
        update: data,
      });
    });
    return toTemplate(row);
  }

  async deleteTemplate(teamId: string, id: string): Promise<void> {
    await this.prisma.checklistTemplate.deleteMany({ where: { id, teamId } });
  }
}
