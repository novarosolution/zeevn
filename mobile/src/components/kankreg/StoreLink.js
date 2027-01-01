import React from "react";

/** Let the browser handle new tabs, link copying and modified clicks. */
export function StoreLink({ onNavigate, ...props }) {
  return (
    <a {...props} onClick={(event) => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
          event.shiftKey || event.altKey) return;
      event.preventDefault();
      onNavigate();
    }} />
  );
}
