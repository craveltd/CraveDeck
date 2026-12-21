import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import "./bridge";

/** Opens the right screen when a system notification is clicked. */
export default function DesktopBridge() {
  const navigate = useNavigate();

  useEffect(
    () => window.craveDesktop?.onNavigate((route) => navigate(route)),
    [navigate]
  );

  return null;
}
