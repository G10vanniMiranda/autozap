const ASAAS_BASE = process.env.ASAAS_API_BASE_URL ?? "https://api-sandbox.asaas.com/v3";

type AsaasRequest = {
  path: string;
  method?: "GET" | "POST";
  body?: unknown;
};

async function asaasRequest<T>({ path, method = "GET", body }: AsaasRequest): Promise<T> {
  const apiKey = process.env.ASAAS_API_KEY;
  if (!apiKey) {
    throw new Error("ASAAS_API_KEY nao configurada.");
  }

  const response = await fetch(`${ASAAS_BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      access_token: apiKey,
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Erro Asaas ${response.status}: ${text}`);
  }

  return response.json() as Promise<T>;
}

export async function createAsaasCustomer(input: {
  name: string;
  email: string;
  externalReference: string;
}) {
  return asaasRequest<{ id: string }>({
    path: "/customers",
    method: "POST",
    body: {
      name: input.name,
      email: input.email,
      externalReference: input.externalReference,
    },
  });
}

export async function createAsaasSubscription(input: {
  customer: string;
  value: number;
  nextDueDate: string;
  cycle?: "MONTHLY";
  description: string;
  externalReference: string;
}) {
  const billingType = process.env.ASAAS_DEFAULT_BILLING_TYPE ?? "UNDEFINED";

  return asaasRequest<{ id: string; invoiceUrl?: string }>({
    path: "/subscriptions",
    method: "POST",
    body: {
      customer: input.customer,
      billingType,
      value: input.value,
      nextDueDate: input.nextDueDate,
      cycle: input.cycle ?? "MONTHLY",
      description: input.description,
      externalReference: input.externalReference,
    },
  });
}

