import { useEffect, useState, type FormEvent } from "react";
import {
  adminAccountService,
  getGrievanceError,
  type AdminAccount,
  type AdminAccountRole,
} from "../services/grievanceService";
import { usePortalDataRevision } from "../services/liveUpdates";

const roles: AdminAccountRole[] = ["admin", "editor", "reviewer"];

export default function AdminAccountsPanel({ token }: { token: string }) {
  const dataRevision = usePortalDataRevision();
  const [accounts, setAccounts] = useState<AdminAccount[]>([]);
  const [drafts, setDrafts] = useState<Record<string, { role: AdminAccountRole; active: boolean }>>({});
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newRole, setNewRole] = useState<AdminAccountRole>("editor");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    adminAccountService.list(token)
      .then((items) => {
        if (!active) return;
        setAccounts(items);
        setDrafts(Object.fromEntries(items.map((item) => [item.id, { role: item.role, active: item.active }])));
      })
      .catch((cause: unknown) => {
        if (active) setError(getGrievanceError(cause, "Could not load administrator accounts."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [token, dataRevision]);

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (creating) return;
    setCreating(true);
    setError("");
    setNotice("");
    try {
      await adminAccountService.create(token, { email: email.trim(), password, role: newRole });
      setEmail("");
      setPassword("");
      setNotice("Account created. The user can sign in with the supplied password.");
    } catch (cause) {
      setError(getGrievanceError(cause, "Could not create the account."));
    } finally {
      setCreating(false);
    }
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>, account: AdminAccount) => {
    event.preventDefault();
    if (savingId) return;
    const draft = drafts[account.id] ?? { role: account.role, active: account.active };
    if (draft.role === account.role && draft.active === account.active) return;
    setSavingId(account.id);
    setError("");
    setNotice("");
    try {
      const updated = await adminAccountService.update(token, account.id, draft);
      setAccounts((items) => items.map((item) => item.id === account.id ? updated : item));
      setDrafts((items) => ({ ...items, [account.id]: { role: updated.role, active: updated.active } }));
      setNotice("Account permissions updated.");
    } catch (cause) {
      setError(getGrievanceError(cause, "Could not update account permissions."));
    } finally {
      setSavingId("");
    }
  };

  return (
    <section className="admin-accounts" aria-labelledby="admin-accounts-title">
      <header>
        <h2 id="admin-accounts-title">User accounts and permissions</h2>
        <p>Only administrators can add users, change roles, or deactivate access.</p>
      </header>

      <form className="admin-account-create" onSubmit={(event) => void handleCreate(event)}>
        <label>
          Email
          <input type="email" autoComplete="email" maxLength={254} required value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        <label>
          Initial password (minimum 12 characters)
          <input type="password" autoComplete="new-password" minLength={12} maxLength={200} required value={password} onChange={(event) => setPassword(event.target.value)} />
        </label>
        <label>
          Role
          <select value={newRole} onChange={(event) => setNewRole(event.target.value as AdminAccountRole)}>
            {roles.map((role) => <option key={role} value={role}>{role}</option>)}
          </select>
        </label>
        <button type="submit" disabled={creating}>{creating ? "Creating…" : "Create account"}</button>
      </form>

      {error && <p className="grievance-error" role="alert">{error}</p>}
      {notice && <p className="admin-account-notice" role="status">{notice}</p>}
      {loading ? (
        <p role="status">Loading accounts…</p>
      ) : accounts.length ? (
        <div className="admin-account-table-wrap">
          <table>
            <thead>
              <tr><th>Email</th><th>Role</th><th>Access</th><th>Action</th></tr>
            </thead>
            <tbody>
              {accounts.map((account) => {
                const draft = drafts[account.id] ?? { role: account.role, active: account.active };
                const changed = draft.role !== account.role || draft.active !== account.active;
                return (
                  <tr key={account.id}>
                    <td>{account.email}</td>
                    <td>
                      <label className="sr-only" htmlFor={`account-role-${account.id}`}>Role for {account.email}</label>
                      <select
                        id={`account-role-${account.id}`}
                        value={draft.role}
                        onChange={(event) => setDrafts((items) => ({
                          ...items,
                          [account.id]: { ...draft, role: event.target.value as AdminAccountRole },
                        }))}
                      >
                        {roles.map((role) => <option key={role} value={role}>{role}</option>)}
                      </select>
                    </td>
                    <td>
                      <label className="sr-only" htmlFor={`account-active-${account.id}`}>Access for {account.email}</label>
                      <select
                        id={`account-active-${account.id}`}
                        value={String(draft.active)}
                        onChange={(event) => setDrafts((items) => ({
                          ...items,
                          [account.id]: { ...draft, active: event.target.value === "true" },
                        }))}
                      >
                        <option value="true">Active</option>
                        <option value="false">Deactivated</option>
                      </select>
                    </td>
                    <td>
                      <form onSubmit={(event) => void handleSave(event, account)}>
                        <button type="submit" disabled={!changed || Boolean(savingId)}>
                          {savingId === account.id ? "Saving…" : "Save"}
                        </button>
                      </form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="village-admin-empty" role="status">No administrator accounts were returned.</p>
      )}
    </section>
  );
}
