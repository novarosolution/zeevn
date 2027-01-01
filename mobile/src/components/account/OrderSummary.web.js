import React, { useState } from "react";
import { packScene, scenePhoto } from "../../content/storeMedia";
import { getProductThumbImageUri } from "../../utils/image";
import { accountDate } from "../../utils/accountDisplay";
import { formatINR } from "../../utils/currency";
import { formatOrderShortId } from "../../utils/orderDisplay";
import { getOrderStatusLabel, isCancelledOrder, isDeliveredOrder } from "../../utils/orderStatus";
import { Icon } from "./AccountShell.web";

export function ItemImage({ item }) {
  const [failed, setFailed] = useState(false);
  const src = scenePhoto(packScene(item, item?.variantLabel || item?.unit), true) || getProductThumbImageUri(item?.image);
  return <span className="zac-photo">{src && !failed
    ? <img loading="lazy" src={src} alt="" onError={() => setFailed(true)} />
    : <Icon name="bag-outline" size={24} />}</span>;
}

export function Status({ order }) {
  const kind = isDeliveredOrder(order.status) ? "done" : isCancelledOrder(order.status) ? "cancelled" : "active";
  return <span className="zac-status" data-kind={kind}>
    <Icon name={kind === "done" ? "checkmark-circle-outline" : kind === "active" ? "time-outline" : "close-circle-outline"} size={16} />
    {getOrderStatusLabel(order.status)}
  </span>;
}

export default function OrderSummary({ order, compact = false }) {
  const lines = order.products || [];
  const count = lines.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  const title = lines.map(item => item.name?.split(" — ")[0]).filter(Boolean);
  const date = accountDate(order.createdAt);
  return (
    <div className="zac-order-line">
      <div className="zac-images">
        {lines.length ? lines.slice(0,2).map((item,index) => <ItemImage key={index} item={item} />) : <ItemImage />}
      </div>
      <div className="zac-order-info">
        <strong>{title.slice(0,2).join(" & ") || "Your order"}{title.length > 2 && " +" + (title.length - 2)}</strong>
        <small>{compact ? "#" + formatOrderShortId(order._id) : count + (count === 1 ? " item" : " items")}
          {date && " · " + date}{order.channel === "walk_in" && " · In store"}</small>
      </div>
      {compact ? <Status order={order} /> : <b>{formatINR(order.totalPrice)}</b>}
    </div>
  );
}
