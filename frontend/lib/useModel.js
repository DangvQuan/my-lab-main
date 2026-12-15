import { useEffect, useState } from "react";
import fetchModel from "./fetchModelData";

export default function useModel(url) {
  const [state, setState] = useState(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetchModel(url, { signal: controller.signal }).then(
      (data) => {
        if (!controller.signal.aborted) setState({ url, data });
      },
      (error) => {
        if (!controller.signal.aborted) setState({ url, error });
      },
    );
    return () => controller.abort();
  }, [url, tick]);
  return state?.url === url
    ? { ...state, refetch: () => setTick((value) => value + 1) }
    : { refetch: () => setTick((value) => value + 1) };
}
