import { z } from "zod";

export const createShippingAddressSchema = z.object({
  email: z.string().email("E-mail inválido"),
  fullName: z.string().trim().min(3, "Nome deve ter no mínimo 3 caracteres"),
  cpf: z.string().min(14, "CPF inválido"),
  phone: z.string().min(15, "Celular inválido"),
  address: z.string().trim().min(5, "Endereço deve ter no mínimo 5 caracteres"),
  number: z.string().trim().min(1, "Número é obrigatório"),
  complement: z.string().optional(),
  neighborhood: z
    .string()
    .trim()
    .min(2, "Bairro deve ter no mínimo 2 caracteres"),
  city: z.string().trim().min(2, "Cidade deve ter no mínimo 2 caracteres"),
  state: z.string().trim().min(2, "Estado deve ter no mínimo 2 caracteres"),
  zipCode: z.string().min(8, "CEP inválido"),
  country: z.string().trim().min(2, "País deve ter no mínimo 2 caracteres"),
});

export type CreateShippingAddressSchema = z.infer<
  typeof createShippingAddressSchema
>;
