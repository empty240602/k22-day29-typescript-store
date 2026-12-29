interface Product {
  id: number;
  title: string;
  price: number;
}

type OrderStatus = "pending" | "shipping" | "done" | "cancelled";

interface Order {
  id: number;
  customer: string;
  status: OrderStatus;
}

type Result<T> =
  | { status: "success"; data: T }
  | { status: "error"; message: string };

const isProduct = (value: unknown): value is Product => {
  if (typeof value !== "object" || value === null) return false;
  const isValidId = "id" in value && typeof value.id === "number";

  const isValidTitle = "title" in value && typeof value.title === "string";

  const isValidPrice = "price" in value && typeof value.price === "number";

  return isValidId && isValidTitle && isValidPrice;
};

class DataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DataError";
  }
}

const parseProducts = (json: string): Result<Product[]> => {
  try {
    const jsonString: unknown = JSON.parse(json);
    if (!Array.isArray(jsonString)) {
      throw new DataError("Dữ liệu không phải mảng");
    }
    const validProducts = jsonString.filter(isProduct);
    return { status: "success", data: validProducts };
  } catch (error) {
    if (error instanceof DataError) {
      return { status: "error", message: error.message };
    }

    return { status: "error", message: "JSON không hợp lệ" };
  }
};

const showResult = (result: Result<Product[]>): string => {
  if (result.status === "error") {
    return `Lỗi: ${result.message}`;
  }

  return `Có ${result.data.length} sản phẩm`;
};

const findById = <T extends { id: number }>(
  item: T[],
  id: number,
): T | undefined => {
  const itemById = item.find((item) => item.id === id);

  return itemById;
};

const updateById = <T extends { id: number }>(
  items: T[],
  id: number,
  changes: Partial<T>,
): T[] => {
  const updateProduct = items.map((item) => {
    if (item.id === id) {
      return { ...item, ...changes };
    }

    return item;
  });

  return updateProduct;
};

const getField = (
  product: Product,
  key: keyof Product,
): Product[keyof Product] => {
  return product[key];
};

const statusLabels: Record<OrderStatus, string> = {
  pending: "Chờ xử lý",
  shipping: "Đang giao hàng",
  done: "Hoàn thành",
  cancelled: "Đã hủy",
};

const countByStatus = (orders: Order[]): Record<OrderStatus, number> => {
  const count: Record<OrderStatus, number> = {
    pending: 0,
    shipping: 0,
    done: 0,
    cancelled: 0,
  };

  for (const order of orders) {
    count[order.status]++;
  }

  return count;
};

console.log(
  parseProducts(
    '[{"id":1,"title":"Áo","price":200000},{"id":2,"title":"Quần"}]',
  ),
);
console.log(parseProducts("[null, 5]"));
console.log(parseProducts('{"id":1}'));
console.log(parseProducts("abc"));

const products: Product[] = [
  { id: 1, title: "Áo", price: 200000 },
  { id: 2, title: "Quần", price: 300000 },
];

const updateProducts = updateById(products, 1, { price: 2500000 });
const oldProduct = findById(products, 1);
const newProdct = findById(updateProducts, 1);

console.log(oldProduct?.price);
console.log(newProdct?.price);

const orders: Order[] = [
  { id: 1, customer: "Empty", status: "shipping" },
  { id: 2, customer: "Empty1", status: "done" },
];

const foundOrder = findById(orders, 1);
console.log(foundOrder?.customer);
console.log(foundOrder?.status);

// console.log(getField(product, "color"));
