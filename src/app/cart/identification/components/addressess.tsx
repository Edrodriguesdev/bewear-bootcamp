"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { PatternFormat } from "react-number-format";
import { toast } from "sonner";
import z from "zod";

import { createShippingAddress } from "@/actions/create-shipping-address";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { shippingAddressTable } from "@/db/schema";
import { useUpdateCartShippingAddress } from "@/hooks/mutations/use-update-cart-shipping-address";
import { useShippingAddresses } from "@/hooks/queries/use-shipping-addresses";

const addressFormSchema = z.object({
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

type AddressFormValues = z.infer<typeof addressFormSchema>;

interface AddressessProps {
  shippingAddresses: (typeof shippingAddressTable.$inferSelect)[];
}

const Addressess = ({ shippingAddresses }: AddressessProps) => {
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: addresses, isLoading } = useShippingAddresses({
    initialData: shippingAddresses,
  });

  const updateCartShippingAddressMutation = useUpdateCartShippingAddress();

  const form = useForm<AddressFormValues>({
    resolver: zodResolver(addressFormSchema),
    defaultValues: {
      email: "",
      fullName: "",
      cpf: "",
      phone: "",
      address: "",
      number: "",
      complement: "",
      neighborhood: "",
      city: "",
      state: "",
      zipCode: "",
      country: "Brasil",
    },
  });

  const onSubmit = async (values: AddressFormValues) => {
    try {
      setIsSubmitting(true);
      const newAddress = await createShippingAddress(values);
      toast.success("Endereço criado com sucesso!");

      // Atualiza o carrinho com o novo endereço
      await updateCartShippingAddressMutation.mutateAsync({
        shippingAddressId: newAddress.id,
      });

      toast.success("Endereço vinculado ao carrinho!");
      form.reset();
      setSelectedAddress(null);
    } catch (error) {
      toast.error("Erro ao criar endereço. Tente novamente.");
      console.error("Erro ao criar endereço:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Identificação</CardTitle>
      </CardHeader>
      <CardContent>
        <RadioGroup value={selectedAddress} onValueChange={setSelectedAddress}>
          {isLoading ? (
            <div className="py-2 text-center">Carregando endereços...</div>
          ) : (
            <>
              {addresses?.map(
                (address: typeof shippingAddressTable.$inferSelect) => (
                  <Card key={address.id} className="mb-2">
                    <CardContent className="pt-2">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value={address.id} id={address.id} />
                        <Label
                          htmlFor={address.id}
                          className="flex-1 cursor-pointer text-[#000]"
                        >
                          <div className="font-medium text-[#000]">
                            {address.recipientName}
                          </div>
                          <div className="text-sm text-[#000]">
                            {address.street}, {address.number}
                            {address.complement && `, ${address.complement}`}
                          </div>
                          <div className="text-muted-foreground text-sm">
                            {address.neighborhood}, {address.city} -{" "}
                            {address.state}
                          </div>
                          <div className="text-muted-foreground text-sm">
                            CEP: {address.zipCode}
                          </div>
                        </Label>
                      </div>
                    </CardContent>
                  </Card>
                ),
              )}

              <Card>
                <CardContent>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="add_new" id="add_new" />
                    <Label htmlFor="add_new">Adicionar novo</Label>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </RadioGroup>

        {selectedAddress && selectedAddress !== "add_new" && (
          <Card className="mt-4">
            <CardContent>
              <div className="flex flex-col space-y-4">
                <div className="text-center">
                  <p className="text-muted-foreground mb-2 text-sm">
                    Endereço selecionado para entrega
                  </p>
                </div>
                <Button
                  onClick={async () => {
                    try {
                      await updateCartShippingAddressMutation.mutateAsync({
                        shippingAddressId: selectedAddress,
                      });
                      toast.success("Endereço vinculado ao carrinho!");
                    } catch (error) {
                      toast.error(
                        "Erro ao vincular endereço. Tente novamente.",
                      );
                      console.error("Erro ao vincular endereço:", error);
                    }
                  }}
                  disabled={updateCartShippingAddressMutation.isPending}
                  className="w-full"
                >
                  {updateCartShippingAddressMutation.isPending
                    ? "Vinculando..."
                    : "Ir para pagamento"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {selectedAddress === "add_new" && (
          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Novo Endereço</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>E-mail</FormLabel>
                          <FormControl>
                            <Input placeholder="seu@email.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="fullName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nome completo</FormLabel>
                          <FormControl>
                            <Input placeholder="Nome completo" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="cpf"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>CPF</FormLabel>
                          <FormControl>
                            <PatternFormat
                              customInput={Input}
                              format="###.###.###-##"
                              placeholder="000.000.000-00"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Celular</FormLabel>
                          <FormControl>
                            <PatternFormat
                              customInput={Input}
                              format="(##) #####-####"
                              placeholder="(00) 00000-0000"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem className="md:col-span-2">
                          <FormLabel>Endereço</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Rua, Avenida, etc."
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="number"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Número</FormLabel>
                          <FormControl>
                            <Input placeholder="123" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="complement"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Complemento (opcional)</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Apartamento, bloco, etc."
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="neighborhood"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Bairro</FormLabel>
                          <FormControl>
                            <Input placeholder="Bairro" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Cidade</FormLabel>
                          <FormControl>
                            <Input placeholder="Cidade" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="state"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Estado</FormLabel>
                          <FormControl>
                            <Input placeholder="Estado" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="zipCode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>CEP</FormLabel>
                          <FormControl>
                            <PatternFormat
                              customInput={Input}
                              format="#####-###"
                              placeholder="00000-000"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="country"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>País</FormLabel>
                          <FormControl>
                            <Input placeholder="País" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Salvando..." : "Salvar Endereço"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        )}
      </CardContent>
    </Card>
  );
};

export default Addressess;
