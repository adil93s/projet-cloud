"use client";

import { Toast } from "@heroui/react";

/** Point de rendu unique des notifications (toast) de l'application. */
export function ToastHost() {
  return <Toast.Provider placement="bottom end" />;
}
