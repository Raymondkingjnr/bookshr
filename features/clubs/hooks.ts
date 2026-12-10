import { useQuery } from "@tanstack/react-query";
import type { Database } from "@/types/database.types";
import { getClubs } from "./api";

type NigerianState = Database["public"]["Enums"]["nigerian_state"] | null | undefined;

export const clubKeys = {
  all: ["clubs"] as const,
  list: (state: NigerianState) => [...clubKeys.all, "list", state ?? "all"] as const,
};

export const useClubs = (state: NigerianState, enabled = true) =>
  useQuery({ queryKey: clubKeys.list(state), queryFn: () => getClubs({ state }), enabled });
