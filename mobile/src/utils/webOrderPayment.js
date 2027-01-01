import QRCode from "qrcode-terminal/vendor/QRCode/index.js";
import levels from "qrcode-terminal/vendor/QRCode/QRErrorCorrectLevel.js";

// Only present payment details from a pending order returned by the account API.
// A link can select an order, but never the destination, amount or URI.
export function pendingUpiPayment(orders, id, now = Date.now()) {
  if (!Array.isArray(orders) || typeof id !== "string" || !id) return null;
  const order = orders.find((row) => String(row?._id || row?.id || "") === id);
  if (order?.status !== "pending_payment" || order.paymentStatus !== "pending" || order.paymentMethod !== "YouPI") return null;
  const expires = order.paymentExpiresAt ? new Date(order.paymentExpiresAt).getTime() : null;
  if (expires !== null && !(expires > now)) return null;
  const amount = Number(order.totalPrice);
  const vpa = String(order.youpi?.vpa || "").trim();
  const payee = String(order.youpi?.payeeName || "").trim();
  if (!Number.isFinite(amount) || amount <= 0 || !vpa || !payee) return null;
  try {
    const uri = new URL(order.youpi.upiUri);
    const fields = uri.searchParams;
    if (uri.protocol !== "upi:" || uri.host !== "pay" || uri.pathname || uri.username || uri.password || uri.hash) return null;
    if (["pa", "pn", "am", "cu"].some((field) => fields.getAll(field).length !== 1)) return null;
    if (fields.get("pa") !== vpa || fields.get("pn") !== payee || fields.get("cu") !== "INR" ||
        Number(fields.get("am")) !== amount) return null;
    return { id, payee, amount, vpa, uri: uri.href, expires };
  } catch {
    return null;
  }
}

// Draw locally so a third-party image service never receives the payment URL.
export function upiQrPath(uri) {
  const code = new QRCode(-1, levels.M);
  code.addData(uri);
  code.make();
  const n = code.getModuleCount();
  const paths = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (code.isDark(y, x)) paths.push("M" + (x + 4) + " " + (y + 4) + "h1v1h-1z");
    }
  }
  return { path: paths.join(""), size: n + 8 };
}
