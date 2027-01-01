import React from "react";
import AccountShell, { AccountError, AccountLink, Avatar, Icon, LoadingAccount } from "./AccountShell.web";
import OrderSummary from "./OrderSummary.web";
import { accountDate, addressLines } from "../../utils/accountDisplay";
import { isDeliveredOrder } from "../../utils/orderStatus";

export default function AccountProfile({ user, orders, loading, error, retry, unread, preview }) {
  const first = user.name?.trim().split(/\s+/)[0];
  const joined = accountDate(user.createdAt, false);
  const lines = addressLines(user.defaultAddress);
  const recent = orders[0];
  const points = Math.max(0, Number(user.rewardPoints) || 0).toLocaleString("en-IN");
  const stats = [
    ["My orders", orders.length, "bag-handle-outline", "MyOrders"],
    ["Delivered", orders.filter(item => isDeliveredOrder(item.status)).length, "cube-outline", "MyOrders", { initialFilter:"delivered" }],
    ["Reward points", points, "gift-outline", preview ? null : "RedeemRewards"],
  ];
  return (
    <AccountShell {...{ user, preview, unread }} current="Profile">
      <div className="zac-welcome">
        <header>
          <div className="zf-label"><Icon name="leaf-outline" size={17} />My account</div>
          <h1>{first ? "Hello, " + first : "Welcome back"}</h1>
          {joined && <span>Member since {joined}</span>}
        </header>
        <div className="zac-stats">
          {stats.map(([label, value, icon, to, params]) => {
            const content = <><Icon name={icon} size={22} /><div><strong>{(loading || error) && to === "MyOrders" ? "—" : value}</strong><small>{label}</small></div></>;
            return to ? <AccountLink key={label} to={to} params={params}>{content}</AccountLink> : <div key={label}>{content}</div>;
          })}
        </div>
      </div>
      <AccountError message={error} retry={retry} />
      <div className="zac-overview">
        <article className="zac-card">
          <div className="zac-row">
            <h2>Personal details</h2>
            <AccountLink className="zac-edit" to="EditProfile" aria-label="Edit profile"><Icon name="create-outline" size={17} />Edit</AccountLink>
          </div>
          <div className="zac-identity"><Avatar user={user} /><strong>{user.name || "My account"}</strong></div>
          <div className="zac-info"><Icon name="mail-outline" />{user.email}</div>
          <div className="zac-info"><Icon name="call-outline" />{user.phone || "No mobile number added"}</div>
        </article>
        <article className="zac-card">
          <div className="zac-row">
            <h2>Delivery address</h2>
            <AccountLink className="zac-edit" to="ManageAddress" aria-label={lines.length ? "Edit address" : "Add address"}>
              <Icon name={lines.length ? "create-outline" : "add"} size={17} />{lines.length ? "Edit" : "Add"}
            </AccountLink>
          </div>
          {lines.length ? <>
            <strong className="zac-home"><Icon name="location-outline" />{user.defaultAddress.addressType || "Home"}</strong>
            <address>{lines.map((line, i) => <div key={i}>{line}</div>)}</address>
          </> : <p>Save your delivery address to fill it in automatically at checkout.</p>}
        </article>
      </div>
      <article className="zac-card zac-recent">
        <div className="zac-row">
          <h2>Latest order</h2>
          <AccountLink to="MyOrders" className="zac-edit">View all <Icon name="arrow-forward" size={17} /></AccountLink>
        </div>
        {loading ? <LoadingAccount /> : recent ? (
          <AccountLink className="zac-latest" to="MyOrders" params={{ orderId: recent._id }}>
            <OrderSummary order={recent} compact /><Icon name="chevron-forward" />
          </AccountLink>
        ) : !error && <div className="zac-row"><p>You haven’t ordered yet.</p><AccountLink to="Shop" className="zac-edit">Shop Zeevan</AccountLink></div>}
      </article>
    </AccountShell>
  );
}
