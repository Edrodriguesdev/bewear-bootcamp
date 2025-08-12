import { shippingAddressTable } from "@/db/schema";

type ShippingAddress = typeof shippingAddressTable.$inferSelect;

export const formatAddress = (address: ShippingAddress): string => {
  const parts = [
    address.recipientName,
    `${address.street}, ${address.number}`,
    address.complement && `${address.complement}`,
    `${address.neighborhood}, ${address.city} - ${address.state}`,
    `CEP: ${address.zipCode}`,
  ];

  return parts.filter(Boolean).join(" - ");
};

export const formatAddressShort = (address: ShippingAddress): string => {
  const parts = [
    address.street,
    address.number,
    address.complement && address.complement,
    address.neighborhood,
    `${address.city} - ${address.state}`,
    `CEP: ${address.zipCode}`,
  ];

  return parts.filter(Boolean).join(", ");
};
