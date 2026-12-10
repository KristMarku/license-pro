import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import "../styles/Admin.css";

function errorText(error) {
  return error?.message || "Veprimi nuk u krye. Provo përsëri.";
}

function localDate(value) {
  if (!value) return "";
  if (typeof value === "string") return value.slice(0, 10);
  const date = new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function todayDate() {
  return localDate(new Date());
}

export default function AdminUsersPanel({ onClose, isPage = false }) {
  const [activeTab, setActiveTab] = useState("control");
  const [users, setUsers] = useState([]);
  const [fields, setFields] = useState([]);
  const [grants, setGrants] = useState([]);
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newExpiry, setNewExpiry] = useState("");
  const [expiryByUser, setExpiryByUser] = useState({});
  const [credentials, setCredentials] = useState(null);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [busyUserId, setBusyUserId] = useState(null);

  async function loadUsers() {
    setIsLoading(true);
    const [usersResult, fieldsResult, grantsResult] = await Promise.all([
      supabase.from("profiles").select("id, email, username, is_admin, created_at").order("created_at", { ascending: false }),
      supabase.from("fields").select("id, title").order("sort_order"),
      supabase.from("user_field_access").select("user_id, field_id, expires_at"),
    ]);
    const failed = [usersResult, fieldsResult, grantsResult].find((result) => result.error);
    if (failed) setErrorMessage(errorText(failed.error));
    setUsers(usersResult.data ?? []);
    setFields(fieldsResult.data ?? []);
    setGrants(grantsResult.data ?? []);
    setIsLoading(false);
  }

  useEffect(() => { loadUsers(); }, []);

  async function callAdmin(action, payload = {}) {
    const { data, error } = await supabase.functions.invoke("admin-users", {
      body: { action, ...payload },
    });
    if (error) {
      let detail = error.message;
      try { detail = (await error.context.json()).error || detail; } catch { /* Keep the SDK message. */ }
      throw new Error(detail);
    }
    if (data?.error) throw new Error(data.error);
    return data;
  }

  async function createUser(event) {
    event.preventDefault();
    setMessage("");
    setErrorMessage("");
    setCredentials(null);
    try {
      const result = await callAdmin("create_user", { username: newUsername, password: newPassword, expiresOn: newExpiry });
      setCredentials(result);
      setNewUsername("");
      setNewPassword("");
      setMessage("Llogaria u krijua dhe aksesi u aktivizua.");
      await loadUsers();
    } catch (error) {
      setErrorMessage(errorText(error));
    }
  }

  async function updateUserAccess(userId) {
    const expiresOn = expiryByUser[userId] ?? "";
    if (!expiresOn) {
      setErrorMessage("Zgjidh datën deri kur do të zgjasë aksesi.");
      return;
    }
    setBusyUserId(userId);
    setMessage("");
    setErrorMessage("");
    try {
      await callAdmin("set_access", { userId, expiresOn });
      setMessage("Aksesi u përditësua.");
      await loadUsers();
    } catch (error) {
      setErrorMessage(errorText(error));
    } finally {
      setBusyUserId(null);
    }
  }

  async function revokeUserAccess(userId) {
    setBusyUserId(userId);
    setMessage("");
    setErrorMessage("");
    try {
      await callAdmin("revoke_access", { userId });
      setMessage("Aksesi i plotë u hoq.");
      await loadUsers();
    } catch (error) {
      setErrorMessage(errorText(error));
    } finally {
      setBusyUserId(null);
    }
  }

  async function deleteUser(account) {
    const confirmed = window.confirm(`A je i sigurt që dëshiron të fshish përdoruesin "${account.username}"? Ky veprim nuk mund të zhbëhet.`);
    if (!confirmed) return;
    setBusyUserId(account.id);
    setMessage("");
    setErrorMessage("");
    try {
      await callAdmin("delete_user", { userId: account.id });
      setMessage(`Përdoruesi ${account.username} u fshi.`);
      await loadUsers();
    } catch (error) {
      setErrorMessage(errorText(error));
    } finally {
      setBusyUserId(null);
    }
  }

  async function copyCredentials() {
    await navigator.clipboard.writeText(`Username: ${credentials.username}\nFjalëkalimi: ${credentials.password}`);
    setMessage("Kredencialet u kopjuan.");
  }

  return (
    <div className={`adminOverlay ${isPage ? "adminOverlay--page" : ""}`} onMouseDown={(event) => !isPage && event.target === event.currentTarget && onClose()}>
      <section className="adminPanel" role="dialog" aria-modal="true" aria-labelledby="adminTitle">
        <header className="adminHeader">
          <div><p className="adminEyebrow">MENTORA · ADMIN</p><h2 id="adminTitle">Kontrollo përdoruesit</h2></div>
          <button className="adminClose" type="button" onClick={onClose} aria-label={isPage ? "Dil nga llogaria" : "Mbyll"}>{isPage ? "Dil" : "×"}</button>
        </header>
        <p className="adminDescription">Krijo llogari për përdoruesit dhe cakto datën e fundit të aksesit në të gjitha fushat.</p>

        <div className="adminTabs" role="tablist" aria-label="Menaxhimi i përdoruesve">
          <button type="button" role="tab" aria-selected={activeTab === "add"} onClick={() => setActiveTab("add")}>Shto përdorues</button>
          <button type="button" role="tab" aria-selected={activeTab === "control"} onClick={() => setActiveTab("control")}>Kontrollo përdoruesit</button>
          <button type="button" role="tab" aria-selected={activeTab === "all"} onClick={() => setActiveTab("all")}>Tabela e përdoruesve</button>
        </div>

        {activeTab === "add" && <>
        <form className="adminCreateForm" onSubmit={createUser}>
          <label>Username<input type="text" required minLength={3} maxLength={32} pattern="[a-zA-Z0-9._-]+" value={newUsername} onChange={(event) => setNewUsername(event.target.value)} placeholder="username" /></label>
          <label>Fjalëkalimi<input type="password" required minLength={8} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} autoComplete="new-password" /></label>
          <label>Akses deri më<input type="date" required min={todayDate()} value={newExpiry} onChange={(event) => setNewExpiry(event.target.value)} /></label>
          <button type="submit" disabled={!newExpiry || newPassword.length < 8}>Krijo llogarinë</button>
        </form>

        {credentials && (
          <div className="adminCredentials" role="status">
            <strong>Kredencialet për t’ia dërguar përdoruesit</strong>
            <span>Username: {credentials.username}</span>
            <span>Fjalëkalimi: {credentials.password}</span>
            <button type="button" onClick={copyCredentials}>Kopjo kredencialet</button>
          </div>
        )}
        </>}
        {message && <p className="adminMessage" role="status">{message}</p>}
        {errorMessage && <p className="quizMessage" role="alert">{errorMessage}</p>}

        {activeTab === "control" && <>
        <h3 className="adminListTitle">Përdoruesit ekzistues</h3>
        {isLoading ? <p>Duke ngarkuar përdoruesit…</p> : (
          <div className="adminUsers">
            {users.map((account) => {
              const userGrants = grants.filter((grant) => grant.user_id === account.id);
              const hasAllFields = fields.length > 0 && fields.every((field) => userGrants.some((grant) => grant.field_id === field.id));
              const expiration = userGrants.find((grant) => grant.expires_at)?.expires_at;
              const expired = expiration && new Date(expiration).getTime() < Date.now();
              const status = account.is_admin ? "Administrator" : !hasAllFields ? "Akses i kufizuar" : expired ? "Aksesi ka skaduar" : expiration ? `Akses deri më ${localDate(expiration)}` : "Akses pa afat";

              return (
                <article className="adminUser adminManagedUser" key={account.id}>
                  <div className="adminUserInfo">
                    <strong>{account.username || "Username mungon"}</strong>
                    <span>{status}</span>
                  </div>
                  {account.is_admin ? <span className="adminRoleBadge">Admin</span> : <div className="adminUserControls">
                    <input
                      aria-label={`Data e përfundimit të aksesit për ${account.username}`}
                      type="date"
                      min={todayDate()}
                      value={expiryByUser[account.id] ?? localDate(expiration)}
                      onChange={(event) => setExpiryByUser((previous) => ({ ...previous, [account.id]: event.target.value }))}
                    />
                    <button type="button" disabled={busyUserId === account.id} onClick={() => updateUserAccess(account.id)}>Ruaj aksesin</button>
                    {hasAllFields && <button className="adminRevokeButton" type="button" disabled={busyUserId === account.id} onClick={() => revokeUserAccess(account.id)}>Hiq aksesin</button>}
                    <button className="adminDeleteButton" type="button" disabled={busyUserId === account.id} onClick={() => deleteUser(account)}>Fshi përdoruesin</button>
                  </div>}
                </article>
              );
            })}
            {users.length === 0 && <p>Nuk ka ende përdorues.</p>}
          </div>
        )}
        </>}

        {activeTab === "all" && <>
          <h3 className="adminListTitle">Tabela e të gjithë përdoruesve</h3>
          {isLoading ? <p>Duke ngarkuar përdoruesit…</p> : (
            <div className="adminTableWrap">
              <table className="adminUserTable">
                <thead><tr><th>Username</th><th>Aksesi</th><th>Roli</th><th>Krijuar më</th></tr></thead>
                <tbody>{users.map((account) => {
                  const userGrants = grants.filter((grant) => grant.user_id === account.id);
                  const hasAllFields = fields.length > 0 && fields.every((field) => userGrants.some((grant) => grant.field_id === field.id));
                  const expiration = userGrants.find((grant) => grant.expires_at)?.expires_at;
                  const expired = expiration && new Date(expiration).getTime() < Date.now();
                  const status = account.is_admin ? "Administrator" : !hasAllFields ? "Akses i kufizuar" : expired ? "Skaduar" : expiration ? `Deri më ${localDate(expiration)}` : "Pa afat";
                  return <tr key={account.id}><td>{account.username || "—"}</td><td>{status}</td><td>{account.is_admin ? "Admin" : "Përdorues"}</td><td>{localDate(account.created_at)}</td></tr>;
                })}</tbody>
              </table>
              {users.length === 0 && <p>Nuk ka ende përdorues.</p>}
            </div>
          )}
        </>}
      </section>
    </div>
  );
}
