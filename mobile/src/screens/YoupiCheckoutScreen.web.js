import React, { useEffect, useMemo, useRef, useState } from "react";
import { useIsFocused } from "@react-navigation/native";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { replaceCustomerRoute } from "../navigation/customerNavigate";
import { fetchMyOrders } from "../services/userService";
import { verifyOrderPayment } from "../services/paymentService";
import { pendingUpiPayment, upiQrPath } from "../utils/webOrderPayment";
import { formatINR } from "../utils/currency";
import { injectWebCssOnce } from "../utils/injectWebCssOnce";
import { WEB_FONT_STACK_BODY, WEB_FONT_STACK_DISPLAY } from "../theme/webTypography";

injectWebCssOnce("zv-upi", `
.zv-upi {height:100%;overflow:auto;box-sizing:border-box;display:flex;padding:clamp(12px,4vw,54px);
  background:#f7f4ed;color:#1c392c;font:500 16px/1.5 ${WEB_FONT_STACK_BODY};--paper:#fff;--edge:#e4ded1}
.zv-upi[data-dark=true]{background:#15221b;color:#fff6e2;--paper:#22332a;--edge:#49584f}
.zv-upi section{margin:auto;max-width:480px;box-sizing:border-box;width:100%;border-radius:22px;background:var(--paper);
  padding:clamp(18px,4vw,36px);text-align:center;border:1px solid var(--edge);overflow-wrap:anywhere}
.zv-upi header {display:flex;align-items:center;justify-content:space-between;font:600 26px/1.1 ${WEB_FONT_STACK_DISPLAY}}
.zv-upi h1{font:600 clamp(27px,3vw,34px)/1.16 ${WEB_FONT_STACK_DISPLAY};margin:20px 0 4px}
.zv-upi p{margin:8px 0 14px}
.zv-upi svg{background:white;display:block;width:min(100%,220px);margin:12px auto}
.zv-upi :is(a,button){cursor:pointer;background:none;border:0;min-height:44px;display:inline-flex;
  align-items:center;justify-content:center;font:700 15px/1.3 ${WEB_FONT_STACK_BODY};text-decoration:underline;
  text-underline-offset:4px;color:inherit;padding:0 10px}
.zv-upi .primary{border-radius:24px;background:#204e37;color:#fff;display:flex;text-decoration:none;min-height:48px;
  margin:14px 0 4px;box-sizing:border-box;width:100%}
.zv-upi[data-dark=true] .primary{background:#f0d6a2;color:#173d2c}
.zv-upi button:disabled{cursor:wait;opacity:.65}
.zv-upi .amount{display:block;font-size:25px}
.zv-upi small{display:block;font-size:14px}
`);

export default function YoupiCheckoutScreen({ navigation, route }) {
  const { isDark } = useTheme();
  const { token } = useAuth();
  const focused = useIsFocused();
  const id = typeof route.params?.orderId === "string" ? route.params.orderId : "";
  const [state, setState] = useState(null);
  const [retry, setRetry] = useState(0);
  const [notice, setNotice] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);
  const close = () => replaceCustomerRoute(navigation, "MyOrders");

  useEffect(() => {
    setState(null);
    setNotice("");
    setConfirming(false);
    if (!focused || !id || !token) return undefined;
    let active = true;
    let timer;
    fetchMyOrders(token).then((orders) => {
      if (!active) return;
      const payment = pendingUpiPayment(orders, id);
      setState({ payment, id });
      if (payment?.expires) {
        timer = setTimeout(() => setState({ payment: null, id }), Math.max(0, payment.expires - Date.now()));
      }
    }).catch(() => {
      if (active) setState({ error: true, id });
    });
    return () => { active = false; clearTimeout(timer); };
  }, [token, id, focused, retry]);

  const payment = state?.id === id ? state.payment : null;
  const qr = useMemo(() => payment ? upiQrPath(payment.uri) : null, [payment]);
  const waiting = id && state?.id !== id;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(payment.vpa);
      setNotice("UPI ID copied.");
    } catch {
      setNotice("Select the UPI ID above to copy it.");
    }
  };
  const submit = async () => {
    if (!confirming || sending.current || !payment) return;
    if (payment.expires && payment.expires <= Date.now()) {
      setState({ payment: null, id });
      return;
    }
    sending.current = true;
    setBusy(true);
    try {
      await verifyOrderPayment(token, payment.id, { confirmed: true });
      close();
    } catch {
      setNotice("We couldn’t confirm the payment. Check My orders before trying again.");
    } finally {
      sending.current = false;
      setBusy(false);
    }
  };

  return (
    <div className="zv-upi" data-dark={isDark}>
      <section>
        <header>Zeevan<button type="button" disabled={busy} onClick={close}>Close</button></header>
        {payment ? (
          <>
            <h1>Pay with UPI</h1>
            <strong className="amount">{formatINR(payment.amount)}</strong>
            <small>Order #{payment.id.slice(-8).toUpperCase()}</small>
            <svg role="img" aria-label="Scan to pay with UPI" viewBox={`0 0 ${qr.size} ${qr.size}`} shapeRendering="crispEdges">
              <path d={qr.path} fill="#000" />
            </svg>
            <strong>{payment.payee}</strong>
            <small>{payment.vpa}</small>
            {confirming ? (
              <>
                <p>Does your UPI app show a successful payment of {formatINR(payment.amount)} to {payment.payee}?</p>
                <button className="primary" type="button" disabled={busy} onClick={submit}>{busy ? "Saving…" : "Yes, I paid"}</button>
                <button type="button" disabled={busy} onClick={() => setConfirming(false)}>Go back</button>
              </>
            ) : (
              <>
                <p>Scan the code or open your UPI app. Check the recipient and amount before paying.</p>
                <a href={payment.uri} className="primary">Open UPI app</a>
                <button type="button" onClick={copy}>Copy UPI ID</button>
                <button type="button" onClick={() => { setNotice(""); setConfirming(true); }}>I have paid</button>
              </>
            )}
            {notice && <p role="status">{notice}</p>}
          </>
        ) : waiting ? <h1 role="status">Checking your order…</h1> : (
          <>
            <h1>{state?.error ? "Unable to load payment" : "Check your orders"}</h1>
            <p>{state?.error ? "Reconnect and try again." : "Open a pending order to pay. If you already paid, check the order status first."}</p>
            {state?.error && <button type="button" onClick={() => setRetry((n) => n + 1)}>Try again</button>}
            <button type="button" className="primary" onClick={close}>My orders</button>
          </>
        )}
      </section>
    </div>
  );
}
