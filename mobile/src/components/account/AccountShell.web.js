import React, { createContext, useContext, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import StoreFormPage from "../kankreg/StoreFormPage.web";
import { StoreLink } from "../kankreg/StoreLink";
import { ACCOUNT_LINKS, webHref } from "../../navigation/webPaths";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { resetNavigationToHome } from "../../navigation/resetToHome";
import DeleteAccountAction from "../store/DeleteAccountAction";
import { accountInitials } from "../../utils/accountDisplay";
import { resolveImageUri } from "../../utils/image";
import "./accountStyles";

const Preview = createContext(false);
const sections = [
  ["Profile", "Profile", "person-outline"],
  ["MyOrders", "My orders", "bag-handle-outline"],
  ["ManageAddress", "Address", "location-outline"],
];

export function Icon({ name, size = 19 }) {
  return <span aria-hidden="true" className="zac-icon"><Ionicons name={name} size={size} color="currentColor" /></span>;
}

export function AccountLink({ to, params = {}, ...props }) {
  const navigation = useNavigation();
  const preview = useContext(Preview);
  const sample = preview && ["Profile", "EditProfile", "ManageAddress", "MyOrders"].includes(to);
  const next = sample ? { ...params, preview: "account" } : params;
  const query = new URLSearchParams();
  if (sample) query.set("preview", "account");
  if (to === "MyOrders" && params.orderId) query.set("orderId", params.orderId);
  if (to === "MyOrders" && params.initialFilter) query.set("initialFilter", params.initialFilter);
  const href = webHref(to, next) + (query.toString() ? "?" + query.toString() : "");
  return <StoreLink {...props} href={href} onNavigate={() => navigation.navigate(to, next)} />;
}

export function Avatar({ user }) {
  const [failed, setFailed] = useState(null);
  const src = user.avatar && resolveImageUri(user.avatar);
  return (
    <span className="zac-avatar" aria-hidden="true">
      {src && src !== failed ? <img src={src} alt="" onError={() => setFailed(src)} /> : accountInitials(user.name)}
    </span>
  );
}

function AccountTools({ user, unread, current }) {
  const navigation = useNavigation();
  const { logout } = useAuth();
  const { toastInfo } = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function signOut() {
    if (busy) return;
    try {
      setBusy(true);
      await logout();
      resetNavigationToHome(navigation);
      toastInfo("You've been signed out.", { title: "Signed out" });
    } catch (err) {
      setError(err.message || "Unable to sign out.");
    } finally { setBusy(false); }
  }
  const links = ACCOUNT_LINKS.slice(3);
  if (user.isDeliveryPartner) links.push(["DeliveryDashboard", "Delivery dashboard", "bicycle-outline"]);
  if (user.isAdmin) links.push(["AdminDashboard", "Admin dashboard", "grid-outline"]);
  return (
    <div className="zac-tools">
      <nav aria-label="More account options">
        {links.map(([key, title, icon]) => (
          <AccountLink key={key} to={key}>
            <Icon name={icon} />{title}
            {key === "Notifications" && unread > 0 && <b>{unread}</b>}
          </AccountLink>
        ))}
      </nav>
      <button type="button" onClick={signOut} disabled={busy}>
        <Icon name="log-out-outline" />{busy ? "Signing out…" : "Sign out"}
      </button>
      {error && <p role="alert" className="zf-problem">{error}</p>}
      {current === "Profile" && <DeleteAccountAction variant="quiet"
        tone={{ ink:"var(--ink)", mute:"var(--muted)", paper:"var(--field)", danger:"var(--error)", line:"var(--line)" }} />}
    </div>
  );
}

export function AccountHeader({ title, label, children }) {
  return (
    <header className="zac-heading">
      <div><div className="zf-label">{label}</div><h1>{title}</h1></div>
      {children}
    </header>
  );
}

export function LoadingAccount() {
  return <div className="zac-loading" role="status" aria-label="Loading account"><i /><i /><i /></div>;
}

export function AccountError({ message, retry }) {
  return message ? <div role="alert" className="zf-flash">{message}
    {retry && <button type="button" onClick={retry}>Try again</button>}
  </div> : null;
}

export default function AccountShell({ current, user, preview = false, unread, children }) {
  const active = current === "EditProfile" ? "Profile" : current;
  return (
    <StoreFormPage className="zac">
      <Preview.Provider value={preview}>
        <div className="zac-wrap" data-current={current}>
          {preview && <div className="zac-demo">
            <span><Icon name="information-circle-outline" size={16} />Local preview · Sample account</span>
            <AccountLink to="Login" params={{ returnTo: current }}>Sign in <Icon name="arrow-forward" size={15} /></AccountLink>
          </div>}
          <div className="zac-layout">
            <div className="zac-menu">
              <div className="zac-person">
                <Avatar user={user} />
                <div><strong>{user.name || "My account"}</strong><small title={user.email}>{user.email}</small></div>
              </div>
              <nav aria-label="My account">
                {sections.map(([key,title,icon]) => (
                  <AccountLink to={key} key={key} aria-current={active === key ? "page" : undefined}>
                    <Icon name={icon} />{title}
                  </AccountLink>
                ))}
              </nav>
            </div>
            <section className="zac-content">{children}</section>
            {preview ? <div className="zac-tools">
              <AccountLink to="Shop"><Icon name="storefront-outline" />Continue shopping</AccountLink>
            </div> : <AccountTools {...{ current, user, unread }} />}
          </div>
        </div>
      </Preview.Provider>
    </StoreFormPage>
  );
}
