import { useLocation } from "react-router-dom";
import { getItem, getProduct, getSection } from "../lib/nav";

/** Reads the current product, section and item from the URL. */
export function useCurrent() {
  const { pathname } = useLocation();
  const parts = pathname.split("/").filter(Boolean);
  const isMap = parts[0] === "map";
  const product = getProduct(isMap ? parts[1] : parts[0]);
  const section = product && !isMap ? getSection(product, parts[1]) : undefined;
  const item = section ? getItem(section, parts[2]) : undefined;
  return { isMap, product, section, item };
}
