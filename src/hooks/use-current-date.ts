"use client";

import * as React from "react";
import { getTodayJakarta } from "@/lib/date";

export function useCurrentDate() {
  const [currentDate, setCurrentDate] = React.useState<Date | null>(null);

  React.useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) setCurrentDate(getTodayJakarta());
    });
    return () => {
      active = false;
    };
  }, []);

  return currentDate;
}

export function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
