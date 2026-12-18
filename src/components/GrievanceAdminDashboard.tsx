import { useEffect, useState, type FormEvent } from "react";
import { adminGrievancesCopy } from "../i18n/adminGrievances";
import type { VillageLanguage } from "../i18n/village";
import {
  getGrievanceError,
  grievanceService,
  type AdminGrievance,
  type GrievanceStatus,
} from "../services/grievanceService";
import { usePortalDataRevision } from "../services/liveUpdates";
import VillageRecordsAdmin from "./VillageRecordsAdmin";
import AdminAccountsPanel from "./AdminAccountsPanel";

type AdminRole = "admin" | "editor" | "reviewer";

const statuses: GrievanceStatus[] = ["Submitted", "Under Review", "Assigned", "In Progress", "Resolved", "Rejected"];

function formatDate(value: string, language: VillageLanguage): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(language === "te" ? "te-IN" : language === "hi" ? "hi-IN" : "en-IN");
}

export default function GrievanceAdminDashboard({ language }: { language: VillageLanguage }) {
  const dataRevision = usePortalDataRevision();
  const copy = adminGrievancesCopy[language];
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState("");
  const [restoringSession, setRestoringSession] = useState(true);
  const [adminEmail, setAdminEmail] = useState("");
  const [userRole, setUserRole] = useState<AdminRole | "">("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [records, setRecords] = useState<AdminGrievance[]>([]);
  const [statusFilter, setStatusFilter] = useState<GrievanceStatus | "All">("All");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [updatingId, setUpdatingId] = useState("");
  const [updateError, setUpdateError] = useState("");
  const [draftStatuses, setDraftStatuses] = useState<Record<string, GrievanceStatus>>({});
  const [draftMessages, setDraftMessages] = useState<Record<string, string>>({});
  const [draftDepartments, setDraftDepartments] = useState<Record<string, string>>({});
  const [draftOfficers, setDraftOfficers] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    const savedToken = window.sessionStorage.getItem("mana-alluri-admin-token");
    if (!savedToken) {
      setRestoringSession(false);
      return () => { active = false; };
    }

    grievanceService.getCurrentUser(savedToken)
      .then((user) => {
        if (!active) return;
        if (!["admin", "editor", "reviewer"].includes(user.role)) {
          window.sessionStorage.removeItem("mana-alluri-admin-token");
          setLoginError(copy.accessDenied);
          return;
        }
        setToken(savedToken);
        setAdminEmail(user.email);
        setUserRole(user.role);
      })
      .catch((error: unknown) => {
        if (!active) return;
        window.sessionStorage.removeItem("mana-alluri-admin-token");
        setLoginError(getGrievanceError(error, copy.loginError));
      })
      .finally(() => {
        if (active) setRestoringSession(false);
      });
    return () => { active = false; };
  }, [copy.accessDenied, copy.loginError]);

  useEffect(() => {
    if (!token || userRole === "editor") return;
    let active = true;
    setLoading(true);
    setLoadError("");
    grievanceService.getAdminGrievances(token, { status: statusFilter, search, page })
      .then((response) => {
        if (!active) return;
        setRecords(response.data);
        setPages(Math.max(1, response.pagination.pages));
        setTotal(response.pagination.total);
      })
      .catch((error: unknown) => {
        if (active) setLoadError(getGrievanceError(error, copy.loadError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [token, userRole, statusFilter, search, page, dataRevision, copy.loadError]);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loginLoading) return;
    setLoginLoading(true);
    setLoginError("");
    try {
      const response = await grievanceService.login(email.trim(), password);
      const user = await grievanceService.getCurrentUser(response.token);
      if (!["admin", "editor", "reviewer"].includes(user.role)) {
        setLoginError(copy.accessDenied);
        return;
      }
      setAdminEmail(user.email);
      setUserRole(user.role);
      setToken(response.token);
      window.sessionStorage.setItem("mana-alluri-admin-token", response.token);
      setPassword("");
    } catch (error) {
      setLoginError(getGrievanceError(error, copy.loginError));
    } finally {
      setLoginLoading(false);
    }
  };

  const handleUpdate = async (event: FormEvent<HTMLFormElement>, record: AdminGrievance) => {
    event.preventDefault();
    if (updatingId || !token) return;
    const status = draftStatuses[record.id] ?? record.status;
    const message = draftMessages[record.id] ?? "";
    const department = draftDepartments[record.id] ?? record.department ?? "";
    const assignedOfficer = draftOfficers[record.id] ?? record.assignedOfficer ?? "";
    const assignmentChanged = department !== (record.department ?? "") || assignedOfficer !== (record.assignedOfficer ?? "");
    if (status === record.status && !message.trim() && !assignmentChanged) {
      setUpdateError("");
      return;
    }
    setUpdatingId(record.id);
    setUpdateError("");
    try {
      const updated = await grievanceService.updateAdminGrievance(
        token,
        record.id,
        status,
        message.trim() || (status !== record.status ? copy.statusMessages[status] : ""),
        {
          department,
          assignedOfficer,
        },
      );
      setRecords((items) => items.map((item) => item.id === updated.id ? updated : item));
      setDraftStatuses((items) => ({ ...items, [record.id]: updated.status }));
      setDraftMessages((items) => ({ ...items, [record.id]: "" }));
      setDraftDepartments((items) => ({ ...items, [record.id]: updated.department ?? "" }));
      setDraftOfficers((items) => ({ ...items, [record.id]: updated.assignedOfficer ?? "" }));
    } catch (error) {
      setUpdateError(getGrievanceError(error, copy.updateError));
    } finally {
      setUpdatingId("");
    }
  };

  const signOut = async () => {
    const activeToken = token;
    let logoutError = "";
    if (activeToken) {
      try {
        await grievanceService.logout(activeToken);
      } catch (error) {
        logoutError = `${copy.logoutError} ${getGrievanceError(error, copy.logoutError)}`;
      }
    }
    setToken("");
    setAdminEmail("");
    setUserRole("");
    window.sessionStorage.removeItem("mana-alluri-admin-token");
    setRecords([]);
    setLoadError("");
    setUpdateError("");
    setLoginError(logoutError);
  };

  return (
    <main className="dashboards-page" id="main-content">
      <header className="dashboards-heading">
        <p className="section-kicker">{copy.title}</p>
        <h1>{copy.title}</h1>
        <p>{copy.subtitle}</p>
      </header>

      <div className="grievance-admin-disclosure" role="note">{copy.localOnly}</div>

      {restoringSession ? (
        <p className="grievance-admin-message" role="status">{copy.loading}</p>
      ) : !token ? (
        <section className="grievance-admin-login" aria-labelledby="admin-login-heading">
          <h2 id="admin-login-heading">{copy.loginHeading}</h2>
          <form onSubmit={(event) => void handleLogin(event)}>
            <label>
              {copy.email}
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
            <label>
              {copy.password}
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            {loginError && <p className="grievance-error" role="alert">{loginError}</p>}
            <button type="submit" disabled={loginLoading}>{loginLoading ? copy.signingIn : copy.signIn}</button>
          </form>
        </section>
      ) : (
        <section className="grievance-admin-content" aria-label={copy.title}>
          <div className="grievance-admin-toolbar">
            <span>{adminEmail}</span>
            <button type="button" onClick={() => void signOut()}>{copy.signOut}</button>
          </div>
          {userRole !== "editor" && (
            <>
          <div className="grievance-admin-filters">
            <label>
              <span>{copy.search}</span>
              <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} />
            </label>
            <label>
              <span>{copy.statusFilter}</span>
              <select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value as GrievanceStatus | "All"); setPage(1); }}>
                <option value="All">{copy.allStatuses}</option>
                {statuses.map((status) => <option key={status} value={status}>{copy.statusLabels[status]}</option>)}
              </select>
            </label>
          </div>

          {loadError && <p className="grievance-error" role="alert">{loadError}</p>}
          {updateError && <p className="grievance-error" role="alert">{updateError}</p>}
          {loading ? (
            <p className="grievance-admin-message" role="status">{copy.loading}</p>
          ) : records.length === 0 ? (
            <p className="grievance-admin-message" role="status">{copy.noRecords}</p>
          ) : (
            <div className="grievance-admin-list">
              {records.map((record) => (
                <article className="grievance-admin-card" key={record.id}>
                  <div className="grievance-admin-card-heading">
                    <h2>{copy.reference}: <code>{record.reference}</code></h2>
                    <span>{copy.submittedAt}: {formatDate(record.createdAt, language)}</span>
                  </div>
                  <dl>
                    <div><dt>{copy.status}</dt><dd>{copy.statusLabels[record.status]}</dd></div>
                    <div><dt>{copy.category}</dt><dd>{record.category}</dd></div>
                    {record.reporterName && <div><dt>{copy.fullName}</dt><dd>{record.reporterName}</dd></div>}
                    <div><dt>{copy.complaintTitle}</dt><dd>{record.title}</dd></div>
                    <div><dt>{copy.mandal}</dt><dd>{record.mandal}</dd></div>
                    <div><dt>{copy.village}</dt><dd>{record.village}</dd></div>
                    <div><dt>{copy.description}</dt><dd>{record.description}</dd></div>
                    {record.contact && <div><dt>{copy.contact}</dt><dd>{record.contact}</dd></div>}
                    {record.department && <div><dt>{copy.department}</dt><dd>{record.department}</dd></div>}
                    {record.assignedOfficer && <div><dt>{copy.assignedOfficer}</dt><dd>{record.assignedOfficer}</dd></div>}
                  </dl>
                  {record.attachments.length > 0 && (
                    <div className="grievance-admin-attachments">
                      <strong>{copy.attachments}</strong>
                      {record.attachments.map((attachment) => (
                        <button
                          key={attachment.id}
                          type="button"
                          onClick={() => void grievanceService.downloadAttachment(token, record.id, attachment.id).then((blob) => {
                            const url = URL.createObjectURL(blob);
                            const link = document.createElement("a");
                            link.href = url;
                            link.download = attachment.fileName;
                            link.click();
                            window.setTimeout(() => URL.revokeObjectURL(url), 1000);
                          }).catch((error: unknown) => setUpdateError(getGrievanceError(error, copy.updateError)))}
                        >
                          {copy.downloadAttachment}: {attachment.fileName}
                        </button>
                      ))}
                    </div>
                  )}
                  <form onSubmit={(event) => void handleUpdate(event, record)}>
                    <label>
                      {copy.status}
                      <select
                        value={draftStatuses[record.id] ?? record.status}
                        onChange={(event) => setDraftStatuses((items) => ({ ...items, [record.id]: event.target.value as GrievanceStatus }))}
                      >
                        {statuses.map((status) => <option key={status} value={status}>{copy.statusLabels[status]}</option>)}
                      </select>
                    </label>
                    <label>
                      {copy.department}
                      <input
                        maxLength={120}
                        value={draftDepartments[record.id] ?? record.department ?? ""}
                        onChange={(event) => setDraftDepartments((items) => ({ ...items, [record.id]: event.target.value }))}
                      />
                    </label>
                    <label>
                      {copy.assignedOfficer}
                      <input
                        maxLength={120}
                        value={draftOfficers[record.id] ?? record.assignedOfficer ?? ""}
                        onChange={(event) => setDraftOfficers((items) => ({ ...items, [record.id]: event.target.value }))}
                      />
                    </label>
                    <label>
                      {copy.statusMessage}
                      <textarea
                        maxLength={500}
                        rows={2}
                        value={draftMessages[record.id] ?? ""}
                        onChange={(event) => setDraftMessages((items) => ({ ...items, [record.id]: event.target.value }))}
                      />
                    </label>
                    <button
                      type="submit"
                      disabled={updatingId === record.id || (
                        (draftStatuses[record.id] ?? record.status) === record.status
                        && !(draftMessages[record.id] ?? "").trim()
                        && (draftDepartments[record.id] ?? record.department ?? "") === (record.department ?? "")
                        && (draftOfficers[record.id] ?? record.assignedOfficer ?? "") === (record.assignedOfficer ?? "")
                      )}
                    >
                      {updatingId === record.id ? copy.saving : copy.updateStatus}
                    </button>
                  </form>
                  <h3>{copy.history}</h3>
                  <ol className="grievance-admin-history">
                    {record.statusHistory.map((item, index) => (
                      <li key={`${item.createdAt}-${index}`}>
                        <strong>{copy.statusLabels[item.status]}</strong>
                        <span>{formatDate(item.createdAt, language)}</span>
                        {item.updatedByEmail && <small>{item.updatedByEmail}</small>}
                        <p>{item.message}</p>
                      </li>
                    ))}
                  </ol>
                </article>
              ))}
            </div>
          )}

          {!loading && pages > 1 && (
            <nav className="grievance-admin-pagination" aria-label={copy.title}>
              <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>{copy.previous}</button>
              <span>{copy.page} {page} / {pages} ({total})</span>
              <button type="button" disabled={page >= pages} onClick={() => setPage((value) => value + 1)}>{copy.next}</button>
            </nav>
          )}
            </>
          )}
          {userRole && <VillageRecordsAdmin token={token} role={userRole} />}
          {userRole === "admin" && <AdminAccountsPanel token={token} />}
        </section>
      )}
    </main>
  );
}
