import React from "react";

export default function Container({children}) {
  return <div className="max-w-[1320px] mx-auto">{children}</div>;
}