import type { ChecklistTemplate, Member, TeamRepository } from "@/domain/ports";

const byName = (a: { name: string }, b: { name: string }) =>
  a.name.localeCompare(b.name);

/** TeamRepository kept in Maps. Values are copied in and out. */
export class InMemoryTeamRepository implements TeamRepository {
  private readonly members = new Map<string, Member>();
  private readonly templates = new Map<string, ChecklistTemplate>();

  async getMember(teamId: string, userId: string): Promise<Member | null> {
    const member = this.members.get(`${teamId}/${userId}`);
    return member ? structuredClone(member) : null;
  }

  async listMembers(teamId: string): Promise<readonly Member[]> {
    return [...this.members.values()]
      .filter((member) => member.teamId === teamId)
      .sort(byName)
      .map((member) => structuredClone(member));
  }

  async saveMember(member: Member): Promise<Member> {
    this.members.set(
      `${member.teamId}/${member.userId}`,
      structuredClone(member),
    );
    return structuredClone(member);
  }

  async listTemplates(teamId: string): Promise<readonly ChecklistTemplate[]> {
    return [...this.templates.values()]
      .filter((template) => template.teamId === teamId)
      .sort(byName)
      .map((template) => structuredClone(template));
  }

  async saveTemplate(template: ChecklistTemplate): Promise<ChecklistTemplate> {
    this.templates.set(
      `${template.teamId}/${template.id}`,
      structuredClone(template),
    );
    return structuredClone(template);
  }

  async deleteTemplate(teamId: string, id: string): Promise<void> {
    this.templates.delete(`${teamId}/${id}`);
  }
}
