"use client";

import type { FormEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import {
  Database,
  ExternalLink,
  LoaderCircle,
  PackagePlus,
  RefreshCw,
  Trash2,
  Truck,
} from "lucide-react";
import Link from "next/link";

type AdminProduct = {
  _id: string;
  name: string;
  slug?: string;
  price: number;
  discount?: number;
  stock?: number;
  variant?: string;
};

type DeliveryStage =
  | "awaiting_payment"
  | "needs_review"
  | "confirmed"
  | "preparing"
  | "dispatched"
  | "out_for_delivery"
  | "delivered";

type AdminOrder = {
  _id: string;
  orderNumber?: string;
  customerName?: string;
  email?: string;
  paymentStatus?: string;
  deliveryMethod?: "address" | "map";
  deliveryStatus?: DeliveryStage;
  inventoryIssue?: boolean;
  totalPrice?: string;
  currency?: string;
  orderDate?: string;
  address?: {
    address?: string;
    city?: string;
    state?: string;
    zip?: string;
    location?: { lat?: number; lng?: number };
  };
};

type AdminView = "products" | "deliveries" | "content";

const stageLabels: Record<DeliveryStage, string> = {
  awaiting_payment: "Awaiting payment",
  needs_review: "Needs review",
  confirmed: "Order confirmed",
  preparing: "Preparing",
  dispatched: "Dispatched",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
};

const editableStages: DeliveryStage[] = [
  "confirmed",
  "preparing",
  "dispatched",
  "out_for_delivery",
  "delivered",
];

function getCurrentDeliveryStage(order: AdminOrder): DeliveryStage {
  return (
    order.deliveryStatus ??
    (order.paymentStatus === "paid"
      ? order.inventoryIssue
        ? "needs_review"
        : "confirmed"
      : "awaiting_payment")
  );
}

const variants = [
  ["freshproduce", "Fresh Produce"],
  ["snacks", "Snacks"],
  ["skincare", "Skin Care"],
  ["frozenfood", "Frozen Food"],
  ["toiletries", "Toiletries"],
  ["Bakery", "Bakery"],
  ["other", "Other"],
];

const fieldClass =
  "mt-1.5 min-h-11 w-full rounded-xl border border-input bg-white px-3 py-2 text-sm text-dark shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-shop-dark-red";

function getErrorMessage(value: unknown, fallback: string) {
  if (
    typeof value === "object" &&
    value !== null &&
    "error" in value &&
    typeof value.error === "string"
  ) {
    return value.error;
  }
  return fallback;
}

async function readResponse<T>(response: Response, fallback: string): Promise<T> {
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) throw new Error(getErrorMessage(data, fallback));
  return data as T;
}

export default function AdminDashboard() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [view, setView] = useState<AdminView>("products");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [busyProduct, setBusyProduct] = useState<string | null>(null);
  const [busyOrder, setBusyOrder] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [stageSelections, setStageSelections] = useState<Record<string, DeliveryStage>>({});

  const loadDashboard = useCallback(async (refresh = false) => {
    if (refresh) {
      setRefreshing(true);
      setError("");
    }
    try {
      const [productResponse, orderResponse] = await Promise.all([
        fetch("/api/admin/products", { cache: "no-store" }),
        fetch("/api/admin/orders", { cache: "no-store" }),
      ]);
      const [nextProducts, nextOrders] = await Promise.all([
        readResponse<AdminProduct[]>(productResponse, "Products could not be loaded."),
        readResponse<AdminOrder[]>(orderResponse, "Orders could not be loaded."),
      ]);
      setProducts(nextProducts);
      setOrders(nextOrders);
      setStageSelections(
        Object.fromEntries(
          nextOrders.map((order) => [
            order._id,
            getCurrentDeliveryStage(order),
          ]),
        ),
      );
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "The admin data could not be loaded.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadDashboard());
  }, [loadDashboard]);

  async function addProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    setSavingProduct(true);
    setError("");
    setMessage("");

    const product = {
      name: formData.get("name"),
      description: formData.get("description"),
      price: formData.get("price"),
      discount: formData.get("discount"),
      stock: formData.get("stock"),
      variant: formData.get("variant"),
    };

    try {
      await readResponse(
        await fetch("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(product),
        }),
        "The product could not be added.",
      );
      form.reset();
      setMessage("Product added to the store.");
      await loadDashboard(true);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "The product could not be added.");
    } finally {
      setSavingProduct(false);
    }
  }

  async function deleteProduct(product: AdminProduct) {
    if (!window.confirm(`Remove "${product.name}" from the shop?`)) return;
    setBusyProduct(product._id);
    setError("");
    setMessage("");
    try {
      await readResponse(
        await fetch(`/api/admin/products?id=${encodeURIComponent(product._id)}`, {
          method: "DELETE",
        }),
        "The product could not be deleted.",
      );
      setProducts((current) => current.filter((item) => item._id !== product._id));
      setMessage(`${product.name} was deleted.`);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "The product could not be deleted.");
    } finally {
      setBusyProduct(null);
    }
  }

  async function updateDelivery(order: AdminOrder) {
    const deliveryStatus = stageSelections[order._id];
    if (!deliveryStatus) return;
    setBusyOrder(order._id);
    setError("");
    setMessage("");
    try {
      await readResponse(
        await fetch("/api/admin/orders", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: order._id, deliveryStatus }),
        }),
        "The delivery stage could not be updated.",
      );
      setOrders((current) =>
        current.map((item) =>
          item._id === order._id ? { ...item, deliveryStatus } : item,
        ),
      );
      setMessage(`${order.orderNumber ?? "Order"} updated to ${stageLabels[deliveryStatus]}.`);
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "The delivery stage could not be updated.");
    } finally {
      setBusyOrder(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-2xl border border-black/6 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <p className="text-sm text-shop_light_text">
          Manage products, orders, and the pages shoppers see.
        </p>
        <button
          type="button"
          onClick={() => void loadDashboard(true)}
          disabled={loading || refreshing}
          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-black/10 bg-white px-4 text-sm font-semibold text-dark transition-colors hover:bg-shop-light-bg disabled:opacity-60"
        >
          <RefreshCw className={`size-4 ${refreshing ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}
      {message && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-black/6 bg-white p-4 shadow-sm sm:p-5">
          <p className="text-sm text-shop_light_text">Products</p>
          <p className="mt-1 text-2xl font-bold text-dark">{loading ? "—" : products.length}</p>
        </div>
        <div className="rounded-2xl border border-black/6 bg-white p-4 shadow-sm sm:p-5">
          <p className="text-sm text-shop_light_text">Recent orders</p>
          <p className="mt-1 text-2xl font-bold text-dark">{loading ? "—" : orders.length}</p>
        </div>
        <div className="col-span-2 rounded-2xl border border-black/6 bg-white p-4 shadow-sm sm:col-span-1 sm:p-5">
          <p className="text-sm text-shop_light_text">Awaiting delivery</p>
          <p className="mt-1 text-2xl font-bold text-dark">
            {loading ? "—" : orders.filter((order) => order.paymentStatus === "paid" && getCurrentDeliveryStage(order) !== "delivered").length}
          </p>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Store administration sections"
        className="grid grid-cols-1 gap-2 rounded-2xl border border-black/6 bg-white p-2 shadow-sm sm:grid-cols-3"
      >
        {([
          ["products", "Products", PackagePlus],
          ["deliveries", "Orders & delivery", Truck],
          ["content", "Store content", Database],
        ] as const).map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={view === key}
            onClick={() => setView(key)}
            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors ${
              view === key
                ? "bg-shop-dark-red text-white shadow-sm"
                : "text-shop_light_text hover:bg-shop-light-bg hover:text-dark"
            }`}
          >
            <Icon className="size-4" />
            {label}
          </button>
        ))}
      </div>

      {view === "products" && (
      <section aria-labelledby="admin-products-title" className="rounded-2xl border border-black/6 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <span className="inline-flex size-10 items-center justify-center rounded-full bg-shop-dark-red/8 text-shop-dark-red">
            <PackagePlus className="size-5" />
          </span>
          <div>
            <h2 id="admin-products-title" className="text-xl font-bold text-dark">Products</h2>
            <p className="text-sm text-shop_light_text">{products.length} products in the shop</p>
          </div>
        </div>

        <form onSubmit={addProduct} className="grid gap-4 rounded-xl bg-shop-light-bg p-4 sm:grid-cols-2 sm:p-5">
          <label className="text-sm font-semibold text-dark">
            Product name
            <input className={fieldClass} name="name" required maxLength={120} />
          </label>
          <label className="text-sm font-semibold text-dark">
            Product type
            <select className={fieldClass} name="variant" required defaultValue="freshproduce">
              {variants.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold text-dark">
            Price (ZMW)
            <input className={fieldClass} name="price" type="number" min="0.01" step="0.01" required />
          </label>
          <label className="text-sm font-semibold text-dark">
            Stock quantity
            <input className={fieldClass} name="stock" type="number" min="0" step="1" required defaultValue="0" />
          </label>
          <label className="text-sm font-semibold text-dark">
            Discount (%)
            <input className={fieldClass} name="discount" type="number" min="0" max="100" step="0.01" required defaultValue="0" />
          </label>
          <label className="text-sm font-semibold text-dark sm:col-span-2">
            Description (optional)
            <textarea className={`${fieldClass} min-h-20 resize-y`} name="description" maxLength={2000} />
          </label>
          <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-shop_light_text">
              Add product photos or categories in{" "}
              <Link href="/studio" className="font-semibold text-shop-dark-red underline underline-offset-2">
                Sanity Studio
                <ExternalLink className="ml-1 inline size-3" />
              </Link>.
            </p>
            <button
              type="submit"
              disabled={savingProduct}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-shop-dark-red px-5 text-sm font-semibold text-white transition-colors hover:bg-shop-light-red disabled:cursor-wait disabled:opacity-70"
            >
              {savingProduct && <LoaderCircle className="size-4 animate-spin" />}
              Add product
            </button>
          </div>
        </form>

        {loading ? (
          <p className="py-8 text-center text-sm text-shop_light_text">Loading products…</p>
        ) : products.length === 0 ? (
          <p className="py-8 text-center text-sm text-shop_light_text">No products found.</p>
        ) : (
          <ul className="mt-5 divide-y divide-black/6">
            {products.map((product) => (
              <li key={product._id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <h3 className="truncate font-semibold text-dark">{product.name}</h3>
                  <p className="mt-1 text-sm text-shop_light_text">
                    ZMW {Number(product.price).toFixed(2)} · Stock: {product.stock ?? "not tracked"}
                    {product.variant ? ` · ${product.variant}` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void deleteProduct(product)}
                  disabled={busyProduct === product._id}
                  aria-label={`Delete ${product.name}`}
                  className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 self-start rounded-full border border-red-200 px-4 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-60 sm:self-auto"
                >
                  {busyProduct === product._id ? <LoaderCircle className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      )}

      {view === "deliveries" && (
      <section aria-labelledby="admin-deliveries-title" className="rounded-2xl border border-black/6 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-shop-dark-red">Delivery</p>
          <h2 id="admin-deliveries-title" className="mt-1 text-xl font-bold text-dark">Delivery stages</h2>
          <p className="mt-1 text-sm text-shop_light_text">
            Check payment and delivery progress for the 100 latest orders.
          </p>
        </div>

        {loading ? (
          <p className="py-8 text-center text-sm text-shop_light_text">Loading orders…</p>
        ) : orders.length === 0 ? (
          <p className="rounded-xl bg-shop-light-bg px-4 py-8 text-center text-sm text-shop_light_text">
            No orders yet.
          </p>
        ) : (
          <ul className="space-y-3">
            {orders.map((order) => {
              const selectedStage =
                stageSelections[order._id] ?? getCurrentDeliveryStage(order);
              const currentStage = getCurrentDeliveryStage(order);
              const paid = order.paymentStatus === "paid";
              return (
                <li key={order._id} className="rounded-xl border border-black/6 p-4 sm:p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 space-y-1">
                      <h3 className="font-semibold text-dark">{order.orderNumber ?? "Order"}</h3>
                      <p className="text-sm text-shop_light_text">{order.customerName ?? "Customer"} · {order.email ?? "No email"}</p>
                      <p className="text-sm text-shop_light_text">
                        {order.deliveryMethod === "map"
                          ? "Map pin delivery"
                          : [
                              order.address?.address,
                              order.address?.city,
                              order.address?.state,
                              order.address?.zip,
                            ]
                              .filter(Boolean)
                              .join(", ")}
                      </p>
                      {typeof order.address?.location?.lat === "number" &&
                        typeof order.address.location.lng === "number" && (
                          <a
                            href={`https://www.openstreetmap.org/?mlat=${order.address.location.lat}&mlon=${order.address.location.lng}#map=17/${order.address.location.lat}/${order.address.location.lng}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-sm font-semibold text-shop-dark-red hover:underline"
                          >
                            <ExternalLink aria-hidden="true" className="size-3.5" />
                            Open delivery pin
                          </a>
                        )}
                      <p className="text-sm font-semibold text-dark">
                        ZMW {Number(order.totalPrice ?? 0).toFixed(2)}
                        <span className={`ml-2 font-medium ${paid ? "text-emerald-700" : "text-amber-700"}`}>
                          Payment {order.paymentStatus ?? "unknown"}
                        </span>
                      </p>
                      {order.orderDate && (
                        <p className="text-xs text-shop_light_text">
                          {new Date(order.orderDate).toLocaleString()}
                        </p>
                      )}
                    </div>
                    <div className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">
                      <label className="sr-only" htmlFor={`delivery-${order._id}`}>Delivery stage for {order.orderNumber}</label>
                      <select
                        id={`delivery-${order._id}`}
                        className={`${fieldClass} mt-0 min-w-48 flex-1`}
                        value={selectedStage}
                        disabled={!paid || busyOrder === order._id}
                        onChange={(event) =>
                          setStageSelections((current) => ({
                            ...current,
                            [order._id]: event.target.value as DeliveryStage,
                          }))
                        }
                      >
                        {!editableStages.includes(selectedStage) && (
                          <option value={selectedStage}>{stageLabels[selectedStage]}</option>
                        )}
                        {editableStages.map((stage) => (
                          <option key={stage} value={stage}>{stageLabels[stage]}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => void updateDelivery(order)}
                        disabled={!paid || busyOrder === order._id || selectedStage === currentStage}
                        className="inline-flex min-h-11 items-center justify-center rounded-full border border-shop-dark-red/20 px-4 text-sm font-semibold text-shop-dark-red transition-colors hover:bg-shop-dark-red/5 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {busyOrder === order._id ? "Saving…" : "Update stage"}
                      </button>
                    </div>
                  </div>
                  {order.inventoryIssue && (
                    <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                      Payment is confirmed, but inventory needs review before delivery progresses.
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
      )}

      {view === "content" && (
        <section aria-labelledby="admin-content-title" className="overflow-hidden rounded-2xl border border-black/6 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-black/6 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-shop-dark-red">Store content</p>
              <h2 id="admin-content-title" className="mt-1 text-xl font-bold text-dark">Manage the shop’s content</h2>
              <p className="mt-1 text-sm text-shop_light_text">
                Update products, categories, brands, blog posts, reviews, and other shop details.
              </p>
            </div>
            <Link
              href="/studio"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-black/10 px-4 text-sm font-semibold text-dark transition-colors hover:bg-shop-light-bg"
            >
              Open in a new tab
              <ExternalLink className="size-4" />
            </Link>
          </div>
          <div className="bg-[#f1f3f8] p-2 sm:p-4">
            <iframe
              title="Sanity content management"
              src="/studio"
              className="h-[75vh] min-h-[680px] w-full rounded-xl border border-black/10 bg-white"
              loading="lazy"
            />
          </div>
        </section>
      )}
    </div>
  );
}
