import type { Icon } from "@phosphor-icons/react";
import { AddressBook, ChartBar, Funnel, Lightning, Package, Wallet, WhatsappLogo } from "@phosphor-icons/react";
import type { ModuleId } from "@/content/types";

/** One icon per module, shared by the module map, the day simulator and the status pill. */
export const moduleIcons: Record<ModuleId, Icon> = {
  whatsapp: WhatsappLogo,
  leads: Funnel,
  crm: AddressBook,
  inventario: Package,
  finanzas: Wallet,
  automatizaciones: Lightning,
  reportes: ChartBar,
};
