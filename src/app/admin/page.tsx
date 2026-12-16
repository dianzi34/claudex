import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ActionForm } from "@/app/admin/action-form";
import {
  changeRoleAction,
  deleteTemplateAction,
  inviteAction,
  saveTemplateAction,
} from "@/app/admin/actions";
import { authorize } from "@/domain/auth";
import { currentActor } from "@/infra/auth/current-actor";
import { getContainer } from "@/infra/container";

const field = "rounded border border-gray-300 px-2 py-1";
const button = "rounded bg-black px-3 py-1 text-white";

async function AdminPanel() {
  await connection();
  const actor = await currentActor();
  if (!actor) redirect("/api/auth/signin?callbackUrl=%2Fadmin");
  // Non-admins can't open the page (issue #37); the actions check again.
  if (!authorize(actor, "member:list", { teamId: actor.teamId })) notFound();

  const { teams } = getContainer();
  const [members, templates] = await Promise.all([
    teams.listMembers(actor.teamId),
    teams.listTemplates(actor.teamId),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="members" className="flex flex-col gap-3">
        <h2 id="members" className="text-lg font-semibold">
          Members
        </h2>
        <table className="text-left">
          <thead>
            <tr>
              <th className="pr-4">GitHub login</th>
              <th className="pr-4">Name</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr key={member.userId}>
                <td className="pr-4">{member.userId}</td>
                <td className="pr-4">{member.name}</td>
                <td>
                  {member.userId === actor.userId ? (
                    `${member.role} (you)`
                  ) : (
                    <ActionForm
                      action={changeRoleAction}
                      label={`Role of ${member.userId}`}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="hidden"
                        name="userId"
                        value={member.userId}
                      />
                      <select
                        name="role"
                        defaultValue={member.role}
                        className={field}
                      >
                        <option value="owner">owner</option>
                        <option value="collaborator">collaborator</option>
                        <option value="admin">admin</option>
                      </select>
                      <button type="submit" className={button}>
                        Save
                      </button>
                    </ActionForm>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <ActionForm
          action={inviteAction}
          label="Invite member"
          resetOnDone
          doneMessage="Invited."
          className="flex flex-wrap items-end gap-2"
        >
          <label className="flex flex-col">
            GitHub username
            <input name="userId" className={field} />
          </label>
          <label className="flex flex-col">
            Name
            <input name="name" className={field} />
          </label>
          <label className="flex flex-col">
            Role
            <select name="role" defaultValue="collaborator" className={field}>
              <option value="owner">owner</option>
              <option value="collaborator">collaborator</option>
            </select>
          </label>
          <button type="submit" className={button}>
            Invite
          </button>
        </ActionForm>
      </section>

      <section aria-labelledby="templates" className="flex flex-col gap-3">
        <h2 id="templates" className="text-lg font-semibold">
          Checklist templates
        </h2>
        {templates.length === 0 ? <p>No templates yet.</p> : null}
        {templates.map((template) => (
          <div
            key={template.id}
            className="flex flex-col gap-2 rounded border border-gray-200 p-3"
          >
            <ActionForm
              action={saveTemplateAction}
              label={`Edit template ${template.name}`}
              className="flex flex-col gap-2"
            >
              <input type="hidden" name="id" value={template.id} />
              <input
                name="name"
                defaultValue={template.name}
                className={field}
              />
              <textarea
                name="items"
                rows={Math.max(3, template.items.length)}
                defaultValue={template.items.join("\n")}
                className={field}
              />
              <button type="submit" className={`self-start ${button}`}>
                Save template
              </button>
            </ActionForm>
            <ActionForm
              action={deleteTemplateAction}
              label={`Delete template ${template.name}`}
            >
              <input type="hidden" name="id" value={template.id} />
              <button type="submit" className="text-sm text-red-700 underline">
                Delete
              </button>
            </ActionForm>
          </div>
        ))}

        <ActionForm
          action={saveTemplateAction}
          label="New template"
          resetOnDone
          doneMessage="Template added."
          className="flex flex-col gap-2 rounded border border-dashed border-gray-300 p-3"
        >
          <h3 className="font-semibold">New template</h3>
          <label className="flex flex-col">
            Name
            <input name="name" className={field} />
          </label>
          <label className="flex flex-col">
            Items (one per line)
            <textarea name="items" rows={3} className={field} />
          </label>
          <button type="submit" className={`self-start ${button}`}>
            Add template
          </button>
        </ActionForm>
      </section>
    </div>
  );
}

export default function AdminPage() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-8">
      <Link href="/tasks" className="text-sm underline">
        ← Tasks
      </Link>
      <h1 className="text-2xl font-semibold">Team admin</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <AdminPanel />
      </Suspense>
    </main>
  );
}
