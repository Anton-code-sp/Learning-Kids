import { useQuery } from "@tanstack/react-query";
import { listGroups } from "./api";

export function useGroups() {
  return useQuery({
    queryKey: ["groups"],
    queryFn: listGroups,
  });
}
