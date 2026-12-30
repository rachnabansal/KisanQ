import { Outlook } from "./Outlook";
import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";
import { type WindowData } from "./ml/predict";
export function Forecast({
  t,
}: {
  t: (a: string, b: string, c: string) => string;
}) {
  const [slots, set] = useState<WindowData[]>();
  const [revision, refresh] = useState(0);
  const [error, fail] = useState(false);
  useEffect(() => {
    let active = true;
    set(undefined);
    fail(false);
    supabase!
      .rpc("slot_options")
      .abortSignal(AbortSignal.timeout(12000))
      .then(({ data, error }) => {
        if (active) {
          fail(!!error);
          set(data || []);
        }
      });
    return () => {
      active = false;
    };
  }, [revision]);
  return (
    <Outlook
      t={t}
      slots={slots}
      error={error}
      refresh={() => refresh((v) => v + 1)}
    />
  );
}
