import { STable, type TableSchema } from "simple-virtual-table-react";

interface Customer {
  id: number;
  name: string;
  city: string;
}

interface Order {
  id: number;
  product: string;
  quantity: number;
}

const customerSchema: TableSchema = {
  type: "object",
  properties: {
    id: { type: "integer" },
    name: { type: "string" },
    city: { type: "string" },
  },
};

const orderSchema: TableSchema = {
  type: "object",
  properties: {
    id: { type: "integer", title: "Order" },
    product: { type: "string" },
    quantity: { type: "integer" },
  },
};

const customers: Customer[] = [
  { id: 1, name: "Acme", city: "Berlin" },
  { id: 2, name: "Globex", city: "Tokyo" },
  { id: 3, name: "Initech", city: "Kathmandu" },
];

// Stands in for: fetch(`/api/customers/${customerId}/orders`).then((res) => res.json())
const fetchOrders = async (customerId: number): Promise<Order[]> => {
  await new Promise((resolve) => setTimeout(resolve, 800));
  return [
    { id: customerId * 100 + 1, product: "Keyboard", quantity: customerId },
    { id: customerId * 100 + 2, product: "Mouse", quantity: customerId + 1 },
  ];
};

const LoadFromApiExample = () => (
  <STable
    schema={customerSchema}
    data={customers}
    height={340}
    detail={{
      load: (customer) => fetchOrders(customer.id),
      render: (_customer, _index, orders) => (
        <STable schema={orderSchema} data={orders} height={132} />
      ),
    }}
  />
);

export default LoadFromApiExample;
