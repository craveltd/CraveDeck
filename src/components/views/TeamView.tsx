import { useState } from "react";
import { UserPlus, Trash2, Mail, Phone, Bell, SlidersHorizontal, ShieldCheck } from "lucide-react";
import { useCraveStore } from "@/stores/useCraveStore";
import { Card } from "./ui";
import { ChoicePill } from "@/design-system/components/ChoicePill";
import { AppearanceSetting } from "@/components/settings/AppearanceSetting";
import type { TeamRole } from "@/types";

function SettingRow({ icon: Icon, title, desc }: { icon: React.ElementType; title: string; desc: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border-subtle p-3">
      <div className="grid h-9 w-9 place-items-center rounded-lg bg-surface-subtle text-copper">
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1">
        <div className="text-sm font-medium">{title}</div>
        <div className="text-xs text-muted-foreground">{desc}</div>
      </div>
      <button className="relative h-6 w-11 rounded-full bg-emerald-500">
        <span className="absolute top-0.5 left-0.5 h-5 w-5 translate-x-5 rounded-full bg-white shadow transition-transform" />
      </button>
    </div>
  );
}

export default function TeamView() {
  const { team, inviteMember, removeMember, updateMemberRole } = useCraveStore();
  const [showInvite, setShowInvite] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<TeamRole>("kitchen");

  const roleMeta: Record<TeamRole, string> = { manager: "Manager", kitchen: "Kitchen", cashier: "Cashier" };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Team & Settings</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage your staff access and workspace preferences.</p>
        </div>
        <button onClick={() => setShowInvite((v) => !v)} className="flex items-center gap-2 rounded-xl bg-copper px-4 py-2.5 text-sm font-semibold text-white hover:bg-copperDeep">
          <UserPlus className="h-4 w-4" /> Invite member
        </button>
      </div>

      {showInvite && (
        <Card className="p-5">
          <h3 className="mb-3 font-semibold">Invite team member</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className="rounded-xl border border-border px-3 py-2.5 text-sm outline-none focus:border-copper" />
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className="rounded-xl border border-border px-3 py-2.5 text-sm outline-none focus:border-copper" />
          </div>
          <div className="mt-3 flex gap-2">
            {(Object.keys(roleMeta) as TeamRole[]).map((r) => (
              <ChoicePill
                key={r}
                selected={role === r}
                onClick={() => setRole(r)}
              >
                {roleMeta[r]}
              </ChoicePill>
            ))}
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button onClick={() => setShowInvite(false)} className="rounded-xl border border-border px-4 py-2 text-sm font-medium hover:bg-surface-interactive">Cancel</button>
            <button
              onClick={() => {
                if (name.trim() && email.trim()) {
                  inviteMember({ name: name.trim(), email: email.trim(), role });
                  setName("");
                  setEmail("");
                  setShowInvite(false);
                }
              }}
              className="rounded-xl bg-copper px-4 py-2 text-sm font-semibold text-white hover:bg-copperDeep"
            >
              Send invite
            </button>
          </div>
        </Card>
      )}

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="px-4 py-3 font-medium">Member</th>
                <th className="px-4 py-3 font-medium">Contact</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Last active</th>
                <th className="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {team.map((m) => (
                <tr key={m.id} className="border-b border-border-subtle last:border-0 hover:bg-surface-interactive/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="grid h-9 w-9 place-items-center rounded-full bg-surface-subtle text-sm font-bold text-copper">
                        {m.name.split(" ").map((w) => w[0]).join("")}
                      </div>
                      <span className="font-semibold">{m.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> {m.email}</div>
                    <div className="flex items-center gap-1.5 text-xs"><Phone className="h-3 w-3" /> {m.phone}</div>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={m.role}
                      onChange={(e) => updateMemberRole(m.id, e.target.value as TeamRole)}
                      className="rounded-lg border border-border bg-white px-2 py-1 text-sm outline-none focus:border-copper"
                    >
                      {(Object.keys(roleMeta) as TeamRole[]).map((r) => (
                        <option key={r} value={r}>{roleMeta[r]}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{m.lastActive}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => removeMember(m.id)} className="rounded-lg p-2 text-muted-foreground hover:bg-rose-50 hover:text-rose-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <AppearanceSetting />

      <Card className="p-5">
        <h2 className="mb-3 font-semibold">Workspace settings</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <SettingRow icon={Bell} title="Order notifications" desc="Push alerts for new & updated orders" />
          <SettingRow icon={SlidersHorizontal} title="Default prep time" desc="Applies when accepting new orders" />
          <SettingRow icon={ShieldCheck} title="Two-factor auth" desc="Extra security for your account" />
        </div>
      </Card>
    </div>
  );
}
