import { useSyncExternalStore } from "react";
import { motion } from "../motion";

export function useMotionState() {
  return useSyncExternalStore(motion.subscribe, motion.get, motion.get);
}
