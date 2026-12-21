export type ProductEntityType = "roupas" | "calcados" | "bolsas";

export interface Roupa {
  id: string;
  name: string;
  category: string;
  size: string;
  color: string;
  price: number;
  cover: string;
  entityType?: ProductEntityType;
}

export interface CatalogItem extends Roupa {
  entityType: ProductEntityType;
}

export interface RoupaPayload {
  name: string;
  category: string;
  size: string;
  color: string;
  price: number;
  cover?: string;
}

export type PartialRoupaPayload = Partial<RoupaPayload>;

export interface RoupaFilters {
  nome?: string;
  categoria?: string;
  cor?: string;
  tamanho?: string;
  preco?: string;
}

export type SortOption = "featured" | "price_asc" | "price_desc" | "name_asc";

export interface User {
  id: string;
  name: string;
  email: string;
  createAt?: string;
}

export interface AuthSession {
  token: string;
  user: User;
}

export interface CartItem {
  productId: string;
  entityType?: ProductEntityType;
  name: string;
  category: string;
  color: string;
  size: string;
  price: number;
  cover: string;
  quantity: number;
}

export type PaymentMethod = "pix" | "card";

export interface OrderShipping {
  fullName: string;
  email: string;
  phone: string;
  cep: string;
  street: string;
  number: string;
  complement?: string;
  neighborhood: string;
  city: string;
  state: string;
}

export interface Order {
  id: string;
  userId?: string;
  createdAt: string;
  status: "confirmado" | "em_preparacao";
  items: CartItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  shipping: OrderShipping;
}
