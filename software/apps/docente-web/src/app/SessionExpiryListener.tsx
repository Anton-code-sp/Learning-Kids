import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useNavigate } from "react-router";

export function SessionExpiryListener() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    function handleExpired() {
      queryClient.clear();
      navigate("/login");
    }

    window.addEventListener("lk:session-expired", handleExpired);
    return () => window.removeEventListener("lk:session-expired", handleExpired);
  }, [navigate, queryClient]);

  return null;
}
