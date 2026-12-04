"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  Calendar,
  Database,
  Download,
  ExternalLink,
  LogOut,
  Mail,
  Menu,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  Edit3,
  DollarSign,
  Clock,
  TrendingUp,
  X,
} from "lucide-react";
import { CATEGORIES, PRODUCTS } from "@/data/products";
import { supabase } from "@/lib/supabase";
import { DbProductRow, mapProductToDbRow } from "@/lib/products-service";
import { AdminAuthGate } from "@/components/admin/AdminAuthGate";
import { ProductEditorModal } from "@/components/admin/ProductEditorModal";

type AdminTab = "overview" | "orders" | "products" | "tags" | "subscribers";
type OrderStatus = "pending" | "crafting" | "shipped" | "delivered" | "cancelled";
type DatePreset = "1d" | "7d" | "28d" | "3m" | "all" | "custom";

const ITEMS_PER_PAGE = 10;

function toLocalDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function escapeCsvCell(val: unknown): string {
  const str = String(val ?? "");
  return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

interface OrderItemRow {
  product_id: string;
  name: string;
  quantity: number;
  price: number;
  pet_name_note?: string;
  selected_color?: string;
  selected_size?: string;
}

interface OrderRow {
  id: string;
  order_ref: string;
  customer_name: string;
  phone: string;
  address: string;
  payment_method: "cod" | "bank" | "whatsapp";
  items: OrderItemRow[];
  subtotal: number;
  free_gift_wrap: boolean;
  status: OrderStatus;
  created_at: string;
}

interface CustomTagRow {
  id: string;
  pet_name: string;
  species: "dog" | "cat";
  shape: string;
  color_name: string;
  color_hex: string;
  rim_finish: string;
  created_at: string;
}

interface SubscriberRow {
  id: string;
  email: string;
  created_at: string;
}

const STATUS_BADGE: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  crafting: "bg-purple-100 text-[#6A329F]",
  shipped: "bg-sky-100 text-[#2E86DE]",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-rose-100 text-rose-700",
};

export default function AdminDashboardPage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [schemaNotice, setSchemaNotice] = useState<string | null>(null);

  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [products, setProducts] = useState<DbProductRow[]>([]);
  const [customTags, setCustomTags] = useState<CustomTagRow[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRow[]>([]);

  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<"all" | OrderStatus>("all");
  const [selectedOrder, setSelectedOrder] = useState<OrderRow | null>(null);

  const [productSearch, setProductSearch] = useState("");
  const [productCatFilter, setProductCatFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<DbProductRow | null>(null);
  const [seeding, setSeeding] = useState(false);

  const [datePreset, setDatePreset] = useState<DatePreset>("7d");
  const [customFrom, setCustomFrom] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return toLocalDateStr(d);
  });
  const [customTo, setCustomTo] = useState(() => toLocalDateStr(new Date()));
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [clearingData, setClearingData] = useState(false);

  const loadAllData = useCallback(async () => {
    setLoading(true);
    setSchemaNotice(null);
    try {
      const [ordRes, prodRes, tagRes, subRes] = await Promise.all([
        supabase.from("orders").select("*").order("created_at", { ascending: false }),
        supabase.from("products").select("*").order("created_at", { ascending: false }),
        supabase
          .from("custom_tag_designs")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("newsletter_subscribers")
          .select("*")
          .order("created_at", { ascending: false }),
      ]);

      const firstErr = ordRes.error || prodRes.error || tagRes.error || subRes.error;
      if (firstErr && firstErr.message.includes("does not exist")) {
        setSchemaNotice(
          "Database tables not found yet. Run supabase/schema.sql in Supabase Dashboard -> SQL Editor."
        );
      } else if (firstErr) {
        setSchemaNotice(firstErr.message);
      }

      if (ordRes.data) {
        const list = ordRes.data as OrderRow[];
        setOrders(list);
        setSelectedOrder((prev) =>
          prev ? list.find((o) => o.id === prev.id) || list[0] || null : list[0] || null
        );
      }
      if (prodRes.data) setProducts(prodRes.data as DbProductRow[]);
      if (tagRes.data) setCustomTags(tagRes.data as CustomTagRow[]);
      if (subRes.data) setSubscribers(subRes.data as SubscriberRow[]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const email = data.session?.user?.email || null;
      setUserEmail(email);
      setAuthChecked(true);
      if (email) loadAllData();
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const email = session?.user?.email || null;
      setUserEmail(email);
      if (email) loadAllData();
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, [loadAllData]);

  const categoryMap = useMemo(
    () => Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label])),
    []
  );

  const dateRange = useMemo(() => {
    const now = new Date();
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    if (datePreset === "all") {
      return { start: null as Date | null, end: null as Date | null };
    }
    if (datePreset === "1d") {
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
      return { start, end: endOfToday };
    }
    if (datePreset === "7d") {
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0, 0);
      return { start, end: endOfToday };
    }
    if (datePreset === "28d") {
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 27, 0, 0, 0, 0);
      return { start, end: endOfToday };
    }
    if (datePreset === "3m") {
      const start = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate(), 0, 0, 0, 0);
      return { start, end: endOfToday };
    }

    const parsedStart = customFrom ? new Date(`${customFrom}T00:00:00`) : null;
    const parsedEnd = customTo ? new Date(`${customTo}T23:59:59.999`) : null;
    return {
      start: parsedStart && !Number.isNaN(parsedStart.getTime()) ? parsedStart : null,
      end: parsedEnd && !Number.isNaN(parsedEnd.getTime()) ? parsedEnd : null,
    };
  }, [datePreset, customFrom, customTo]);

  const inSelectedRange = useCallback(
    (isoDate: string) => {
      if (!dateRange.start && !dateRange.end) return true;
      const dt = new Date(isoDate);
      if (Number.isNaN(dt.getTime())) return false;
      if (dateRange.start && dt < dateRange.start) return false;
      if (dateRange.end && dt > dateRange.end) return false;
      return true;
    },
    [dateRange]
  );

  const scopedOrders = useMemo(
    () => orders.filter((o) => inSelectedRange(o.created_at)),
    [orders, inSelectedRange]
  );
  const scopedTags = useMemo(
    () => customTags.filter((t) => inSelectedRange(t.created_at)),
    [customTags, inSelectedRange]
  );
  const scopedSubscribers = useMemo(
    () => subscribers.filter((s) => inSelectedRange(s.created_at)),
    [subscribers, inSelectedRange]
  );

  const handleSelectPreset = (preset: Exclude<DatePreset, "custom">) => {
    setDatePreset(preset);
    const today = new Date();
    setCustomTo(toLocalDateStr(today));
    if (preset === "1d") {
      setCustomFrom(toLocalDateStr(today));
    } else if (preset === "7d") {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6);
      setCustomFrom(toLocalDateStr(d));
    } else if (preset === "28d") {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 27);
      setCustomFrom(toLocalDateStr(d));
    } else if (preset === "3m") {
      const d = new Date(today.getFullYear(), today.getMonth() - 3, today.getDate());
      setCustomFrom(toLocalDateStr(d));
    } else if (preset === "all") {
      const earliest = orders.reduce<Date | null>((min, o) => {
        const dt = new Date(o.created_at);
        if (Number.isNaN(dt.getTime())) return min;
        return !min || dt < min ? dt : min;
      }, null);
      setCustomFrom(toLocalDateStr(earliest || today));
    }
  };

  // Revenue & Analytics Metrics (scoped to selected date range / calendar)
  const metrics = useMemo(() => {
    const validOrders = scopedOrders.filter((o) => o.status !== "cancelled");
    const totalRevenue = validOrders.reduce((s, o) => s + Number(o.subtotal || 0), 0);
    const pendingCount = scopedOrders.filter(
      (o) => o.status === "pending" || o.status === "crafting"
    ).length;
    const avgOrder = validOrders.length > 0 ? totalRevenue / validOrders.length : 0;

    const byMethod = {
      cod: validOrders
        .filter((o) => o.payment_method === "cod")
        .reduce((s, o) => s + Number(o.subtotal || 0), 0),
      bank: validOrders
        .filter((o) => o.payment_method === "bank")
        .reduce((s, o) => s + Number(o.subtotal || 0), 0),
      whatsapp: validOrders
        .filter((o) => o.payment_method === "whatsapp")
        .reduce((s, o) => s + Number(o.subtotal || 0), 0),
    };

    const days: { key: string; label: string; title: string; total: number }[] = [];
    const now = new Date();

    if (datePreset === "1d") {
      const todayKey = toLocalDateStr(now);
      for (let slot = 0; slot < 6; slot++) {
        const startHour = slot * 4;
        const endHour = startHour + 3;
        const slotTotal = validOrders
          .filter((o) => {
            const dt = new Date(o.created_at);
            return (
              toLocalDateStr(dt) === todayKey &&
              dt.getHours() >= startHour &&
              dt.getHours() <= endHour
            );
          })
          .reduce((s, o) => s + Number(o.subtotal || 0), 0);
        const label =
          startHour === 0
            ? "12am"
            : startHour < 12
              ? `${startHour}am`
              : startHour === 12
                ? "12pm"
                : `${startHour - 12}pm`;
        days.push({
          key: `h-${startHour}`,
          label,
          title: `${label}–${endHour + 1 === 24 ? "12am" : endHour + 1 > 12 ? `${endHour + 1 - 12}pm` : `${endHour + 1}am`}`,
          total: slotTotal,
        });
      }
    } else if (datePreset === "7d") {
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const dayKey = toLocalDateStr(d);
        const dayTotal = validOrders
          .filter((o) => toLocalDateStr(new Date(o.created_at)) === dayKey)
          .reduce((s, o) => s + Number(o.subtotal || 0), 0);
        days.push({
          key: dayKey,
          label: d.toLocaleDateString("en-US", { weekday: "short" }),
          title: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
          total: dayTotal,
        });
      }
    } else if (datePreset === "28d") {
      for (let wk = 3; wk >= 0; wk--) {
        const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (wk * 7 + 6), 0, 0, 0, 0);
        const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() - wk * 7, 23, 59, 59, 999);
        const wkTotal = validOrders
          .filter((o) => {
            const dt = new Date(o.created_at);
            return dt >= start && dt <= end;
          })
          .reduce((s, o) => s + Number(o.subtotal || 0), 0);
        const rangeText = `${start.toLocaleDateString("en-US", { month: "short", day: "numeric" })}–${end.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
        days.push({
          key: `wk-${4 - wk}`,
          label: `${start.getMonth() + 1}/${start.getDate()}`,
          title: rangeText,
          total: wkTotal,
        });
      }
    } else if (datePreset === "3m") {
      for (let m = 2; m >= 0; m--) {
        const monthStart = new Date(now.getFullYear(), now.getMonth() - m, 1, 0, 0, 0, 0);
        const monthEnd = new Date(now.getFullYear(), now.getMonth() - m + 1, 0, 23, 59, 59, 999);
        const mTotal = validOrders
          .filter((o) => {
            const dt = new Date(o.created_at);
            return dt >= monthStart && dt <= monthEnd;
          })
          .reduce((s, o) => s + Number(o.subtotal || 0), 0);
        days.push({
          key: `m-${monthStart.getFullYear()}-${monthStart.getMonth()}`,
          label: monthStart.toLocaleDateString("en-US", { month: "short" }),
          title: monthStart.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
          total: mTotal,
        });
      }
    } else {
      const startMs =
        dateRange.start?.getTime() ??
        validOrders.reduce((min, o) => {
          const t = new Date(o.created_at).getTime();
          return Number.isNaN(t) ? min : Math.min(min, t);
        }, new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6).getTime());
      const endMs = dateRange.end?.getTime() ?? now.getTime();
      const safeStartMs = Math.min(startMs, endMs);
      const daySpan = Math.max(1, Math.ceil((endMs - safeStartMs) / 86400000));
      const bucketCount = daySpan <= 10 ? daySpan : 7;
      const stepMs = Math.max(86400000, Math.ceil((endMs - safeStartMs + 1) / bucketCount));

      for (let b = 0; b < bucketCount; b++) {
        const bStart = new Date(safeStartMs + b * stepMs);
        const bEnd = new Date(
          b === bucketCount - 1 ? endMs : safeStartMs + (b + 1) * stepMs - 1
        );
        const bTotal = validOrders
          .filter((o) => {
            const t = new Date(o.created_at).getTime();
            return t >= bStart.getTime() && t <= bEnd.getTime();
          })
          .reduce((s, o) => s + Number(o.subtotal || 0), 0);
        days.push({
          key: `b-${b}`,
          label: `${bStart.getMonth() + 1}/${bStart.getDate()}`,
          title: `${bStart.toLocaleDateString("en-US", { month: "short", day: "numeric" })}–${bEnd.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`,
          total: bTotal,
        });
      }
    }

    const maxDay = Math.max(100, ...days.map((d) => d.total));
    const trendHeading =
      datePreset === "1d"
        ? "Today's Revenue Trend"
        : datePreset === "7d"
          ? "7-Day Revenue Trend"
          : datePreset === "28d"
            ? "28-Day Revenue Trend"
            : datePreset === "3m"
              ? "3-Month Revenue Trend"
              : datePreset === "all"
                ? "All-Time Revenue Trend"
                : "Custom Range Revenue Trend";

    return {
      totalRevenue,
      totalOrders: scopedOrders.length,
      pendingCount,
      avgOrder,
      byMethod,
      days,
      maxDay,
      trendHeading,
    };
  }, [scopedOrders, datePreset, dateRange]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const statusOk = orderStatusFilter === "all" || o.status === orderStatusFilter;
      const q = orderSearch.trim().toLowerCase();
      const textOk =
        !q ||
        o.order_ref.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q);
      return statusOk && textOk;
    });
  }, [orders, orderStatusFilter, orderSearch]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const catOk = productCatFilter === "all" || p.category === productCatFilter;
      const q = productSearch.trim().toLowerCase();
      const textOk =
        !q || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [products, productCatFilter, productSearch]);

  useEffect(() => {
    setCurrentPage(1);
  }, [productSearch, productCatFilter]);

  const totalProductPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / ITEMS_PER_PAGE)
  );
  const safeCurrentPage = Math.min(currentPage, totalProductPages);

  useEffect(() => {
    if (currentPage > totalProductPages) {
      setCurrentPage(totalProductPages);
    }
  }, [currentPage, totalProductPages]);

  const paginatedProducts = useMemo(() => {
    const start = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, safeCurrentPage]);

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);
    if (!error) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
      setSelectedOrder((prev) => (prev?.id === orderId ? { ...prev, status } : prev));
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!window.confirm("Delete this order record permanently?")) return;
    const { error } = await supabase.from("orders").delete().eq("id", orderId);
    if (!error) {
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      if (selectedOrder?.id === orderId) setSelectedOrder(null);
    }
  };

  const handleSeedDefaultProducts = async () => {
    setSeeding(true);
    const rows = PRODUCTS.map((p) => mapProductToDbRow(p, true));
    const { error } = await supabase.from("products").upsert(rows, { onConflict: "id" });
    if (error) {
      setSchemaNotice(error.message);
    } else {
      await loadAllData();
    }
    setSeeding(false);
  };

  const handleToggleProductActive = async (prod: DbProductRow) => {
    const next = !prod.is_active;
    const { error } = await supabase
      .from("products")
      .update({ is_active: next })
      .eq("id", prod.id);
    if (!error) {
      setProducts((prev) =>
        prev.map((p) => (p.id === prod.id ? { ...p, is_active: next } : p))
      );
    }
  };

  const handleDeleteProduct = async (prodId: string) => {
    if (!window.confirm("Delete this product from the live catalog?")) return;
    const { error } = await supabase.from("products").delete().eq("id", prodId);
    if (!error) {
      setProducts((prev) => prev.filter((p) => p.id !== prodId));
    }
  };

  const handleExportSubscribers = () => {
    const csv = [
      "email,subscribed_at",
      ...subscribers.map((s) => `${s.email},${s.created_at}`),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "daisys-love-subscribers.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadAllData = () => {
    const rows: string[] = [];
    rows.push(["SECTION", "METRIC / REF", "DETAILS", "AMOUNT / VALUE", "STATUS / CHANNEL", "DATE"].map(escapeCsvCell).join(","));
    rows.push(["Summary", "Date Filter", datePreset === "custom" ? `${customFrom} to ${customTo}` : datePreset, "", "", ""].map(escapeCsvCell).join(","));
    rows.push(["Summary", "Total Revenue (USD)", "Excludes cancelled", metrics.totalRevenue.toFixed(2), "", ""].map(escapeCsvCell).join(","));
    rows.push(["Summary", "Total Orders", `${metrics.pendingCount} pending/crafting`, metrics.totalOrders, "", ""].map(escapeCsvCell).join(","));
    rows.push(["Summary", "Average Order Value", "", metrics.avgOrder.toFixed(2), "", ""].map(escapeCsvCell).join(","));
    rows.push(["Summary", "COD Revenue", "", metrics.byMethod.cod.toFixed(2), "cod", ""].map(escapeCsvCell).join(","));
    rows.push(["Summary", "Bank Transfer Revenue", "", metrics.byMethod.bank.toFixed(2), "bank", ""].map(escapeCsvCell).join(","));
    rows.push(["Summary", "WhatsApp Revenue", "", metrics.byMethod.whatsapp.toFixed(2), "whatsapp", ""].map(escapeCsvCell).join(","));

    for (const o of scopedOrders) {
      const itemsText = (o.items || [])
        .map((it) => `${it.name} x${it.quantity}${it.pet_name_note ? ` (${it.pet_name_note})` : ""}`)
        .join("; ");
      rows.push(
        [
          "Order",
          o.order_ref,
          `${o.customer_name} | ${o.phone} | ${o.address} | Items: ${itemsText}`,
          Number(o.subtotal || 0).toFixed(2),
          `${o.payment_method} / ${o.status}`,
          new Date(o.created_at).toLocaleString(),
        ]
          .map(escapeCsvCell)
          .join(",")
      );
    }

    for (const t of scopedTags) {
      rows.push(
        [
          "3D Tag Log",
          t.pet_name,
          `${t.species} | ${t.shape} | ${t.color_name} | ${t.rim_finish}`,
          "",
          "custom_tag",
          new Date(t.created_at).toLocaleString(),
        ]
          .map(escapeCsvCell)
          .join(",")
      );
    }

    for (const s of scopedSubscribers) {
      rows.push(
        ["Subscriber", s.email, "Newsletter", "", "active", new Date(s.created_at).toLocaleString()]
          .map(escapeCsvCell)
          .join(",")
      );
    }

    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `daisys-love-analytics-${datePreset}-${toLocalDateStr(new Date())}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearAllData = async () => {
    setClearingData(true);
    setSchemaNotice(null);
    try {
      const [ordDel, tagDel, subDel] = await Promise.all([
        supabase.from("orders").delete().not("id", "is", null),
        supabase.from("custom_tag_designs").delete().not("id", "is", null),
        supabase.from("newsletter_subscribers").delete().not("id", "is", null),
      ]);

      const err = ordDel.error || tagDel.error || subDel.error;
      if (err) {
        setSchemaNotice(`Could not clear all data: ${err.message}`);
      } else {
        setOrders([]);
        setSelectedOrder(null);
        setCustomTags([]);
        setSubscribers([]);
        setConfirmClearOpen(false);
        await loadAllData();
      }
    } finally {
      setClearingData(false);
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#FFF6FA] flex items-center justify-center font-display text-[#6A329F]">
        Checking admin session...
      </div>
    );
  }

  if (!userEmail) {
    return <AdminAuthGate onSignedIn={() => loadAllData()} />;
  }

  return (
    <div className="min-h-screen bg-[#FFF6FA] text-[#29173B] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-[#6A329F]/10 p-4 lg:p-5 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center justify-between gap-3 lg:pb-5 lg:border-b lg:border-[#6A329F]/10">
            <div className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt="Daisy's Love"
                className="w-10 h-10 rounded-full object-cover border border-[#FF7EB9]/30"
              />
              <div>
                <h1 className="font-display text-base font-semibold text-[#6A329F]">
                  Daisy&apos;s Love
                </h1>
                <p className="text-[11px] font-medium text-[#6C5782]">Admin Back-Office</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              className="lg:hidden px-3.5 py-2 rounded-full bg-[#F3EAFC] border border-[#6A329F]/15 text-xs font-semibold text-[#6A329F] inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#EADCF8] transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" />
              ) : (
                <Menu className="w-4 h-4" />
              )}
              <span>Menu</span>
            </button>
          </div>

          <nav className="hidden lg:grid lg:mt-5 grid-cols-1 gap-1.5">
            {(
              [
                { id: "overview", label: "Overview & Revenue", icon: BarChart3 },
                { id: "orders", label: `Orders (${orders.length})`, icon: ShoppingBag },
                { id: "products", label: `Products (${products.length})`, icon: Package },
                { id: "tags", label: `3D Tags (${customTags.length})`, icon: Sparkles },
                { id: "subscribers", label: `Subscribers (${subscribers.length})`, icon: Mail },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors text-left ${
                    active
                      ? "bg-[#6A329F] text-white shadow-sm"
                      : "text-[#6C5782] hover:bg-[#FFF6FA] hover:text-[#6A329F]"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block lg:mt-6 lg:pt-5 lg:border-t lg:border-[#6A329F]/10 space-y-2.5">
          <p className="text-[11px] text-[#6C5782] truncate">Signed in: {userEmail}</p>
          <div className="flex items-center gap-2">
            <a
              href="/"
              className="flex-1 px-3 py-2 rounded-xl bg-[#FFF6FA] text-[#6A329F] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#F3EAFC]"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Storefront
            </a>
            <button
              type="button"
              onClick={() => supabase.auth.signOut()}
              className="px-3 py-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer hover:bg-rose-100"
            >
              <LogOut className="w-3.5 h-3.5" />
              Out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Right-Side Slide-Over Drawer Backdrop */}
      <div
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden={!mobileMenuOpen}
        className={`lg:hidden fixed inset-0 bg-black/40 backdrop-blur-[2px] z-40 transition-opacity duration-300 ${
          mobileMenuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Mobile Right-Side Slide-Over Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Admin navigation drawer"
        className={`lg:hidden fixed inset-y-0 right-0 z-50 w-72 max-w-[80vw] h-full bg-white border-l border-[#6A329F]/10 shadow-2xl p-5 flex flex-col justify-between transition-transform duration-300 ease-out ${
          mobileMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#6A329F]/10 shrink-0">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Daisy's Love"
              className="w-9 h-9 rounded-full object-cover border border-[#FF7EB9]/30"
            />
            <div>
              <p className="font-display text-sm font-semibold text-[#6A329F]">
                Daisy&apos;s Love
              </p>
              <p className="text-[11px] font-medium text-[#6C5782]">Admin Back-Office</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
            className="w-8 h-8 rounded-full bg-[#F3EAFC] text-[#6A329F] hover:bg-[#EADCF8] flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 grid grid-cols-1 gap-1.5 content-start">
          {(
            [
              { id: "overview", label: "Overview & Revenue", icon: BarChart3 },
              { id: "orders", label: `Orders (${orders.length})`, icon: ShoppingBag },
              { id: "products", label: `Products (${products.length})`, icon: Package },
              { id: "tags", label: `3D Tags (${customTags.length})`, icon: Sparkles },
              { id: "subscribers", label: `Subscribers (${subscribers.length})`, icon: Mail },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors text-left ${
                  active
                    ? "bg-[#6A329F] text-white shadow-sm"
                    : "text-[#6C5782] hover:bg-[#FFF6FA] hover:text-[#6A329F]"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-[#6A329F]/10 space-y-2.5 shrink-0">
          <p className="text-[11px] text-[#6C5782] truncate">Signed in: {userEmail}</p>
          <div className="flex items-center gap-2">
            <a
              href="/"
              className="flex-1 px-3 py-2 rounded-xl bg-[#FFF6FA] text-[#6A329F] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#F3EAFC]"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Storefront
            </a>
            <button
              type="button"
              onClick={() => supabase.auth.signOut()}
              className="px-3 py-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer hover:bg-rose-100"
            >
              <LogOut className="w-3.5 h-3.5" />
              Out
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 max-w-[1400px] w-full mx-auto space-y-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#6A329F]">
              {activeTab === "overview" && "Revenue & Store Overview"}
              {activeTab === "orders" && "Orders Management"}
              {activeTab === "products" && "Products & Media Catalog"}
              {activeTab === "tags" && "Custom 3D Pet Tag Studio Logs"}
              {activeTab === "subscribers" && "Newsletter Subscribers"}
            </h2>
            <p className="text-xs text-[#6C5782] mt-0.5">
              Connected live to Supabase PostgreSQL &amp; Storage
            </p>
          </div>

          <button
            type="button"
            onClick={loadAllData}
            disabled={loading}
            className="px-4 py-2 rounded-full bg-white border border-[#6A329F]/15 text-xs font-semibold text-[#6A329F] inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#F3EAFC]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh Data
          </button>
        </div>

        {schemaNotice && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs font-semibold text-amber-800 flex items-center justify-between gap-3">
            <span>{schemaNotice}</span>
          </div>
        )}

        {/* TAB 1: OVERVIEW & REVENUE */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Calendar & Date Range Filter Bar */}
            <div className="rounded-2xl luxury-surface p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6A329F] mr-1">
                  <Calendar className="w-4 h-4" />
                  Period:
                </span>
                {(
                  [
                    { id: "1d", label: "1 Day" },
                    { id: "7d", label: "7 Days" },
                    { id: "28d", label: "28 Days" },
                    { id: "3m", label: "3 Months" },
                    { id: "all", label: "All Time" },
                  ] as const
                ).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                      datePreset === preset.id
                        ? "bg-[#6A329F] text-white shadow-sm"
                        : "bg-[#FFF6FA] text-[#6C5782] hover:bg-[#F3EAFC] hover:text-[#6A329F]"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-[#6C5782]">Calendar:</span>
                <input
                  type="date"
                  aria-label="Start date"
                  value={customFrom}
                  onChange={(e) => {
                    setCustomFrom(e.target.value);
                    setDatePreset("custom");
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#FFF6FA] border border-[#6A329F]/15 text-xs font-medium text-[#29173B] focus:outline-none focus:border-[#6A329F]"
                />
                <span className="text-[#6C5782]">to</span>
                <input
                  type="date"
                  aria-label="End date"
                  value={customTo}
                  onChange={(e) => {
                    setCustomTo(e.target.value);
                    setDatePreset("custom");
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#FFF6FA] border border-[#6A329F]/15 text-xs font-medium text-[#29173B] focus:outline-none focus:border-[#6A329F]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {[
                {
                  label: "Total Revenue",
                  value: `$${metrics.totalRevenue.toFixed(2)}`,
                  sub: "Excludes cancelled orders",
                  icon: DollarSign,
                  color: "text-[#6A329F] bg-[#F3EAFC]",
                },
                {
                  label: "Total Orders",
                  value: String(metrics.totalOrders),
                  sub: `${metrics.pendingCount} pending / crafting`,
                  icon: ShoppingBag,
                  color: "text-[#FF7EB9] bg-[#FFEBF4]",
                },
                {
                  label: "Average Order Value",
                  value: `$${metrics.avgOrder.toFixed(2)}`,
                  sub: "Per confirmed basket",
                  icon: TrendingUp,
                  color: "text-[#2E86DE] bg-[#E8F3FF]",
                },
                {
                  label: "Catalog & Audience",
                  value: `${products.length} / ${scopedSubscribers.length}`,
                  sub: `DB products / Emails (${scopedTags.length} 3D tags)`,
                  icon: Clock,
                  color: "text-[#6A329F] bg-[#F3EAFC]",
                },
              ].map((kpi) => {
                const Icon = kpi.icon;
                return (
                  <div key={kpi.label} className="rounded-2xl luxury-surface p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#6C5782]">{kpi.label}</span>
                      <span className={`w-8 h-8 rounded-xl flex items-center justify-center ${kpi.color}`}>
                        <Icon className="w-4 h-4" />
                      </span>
                    </div>
                    <p className="font-display text-3xl font-semibold text-[#29173B] tabular-nums">
                      {kpi.value}
                    </p>
                    <p className="text-[11px] text-[#6C5782]">{kpi.sub}</p>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Dynamic Revenue Bar Chart */}
              <div className="lg:col-span-7 rounded-2xl luxury-surface p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-semibold text-[#29173B]">
                    {metrics.trendHeading}
                  </h3>
                  <span className="text-xs text-[#6C5782]">USD ($)</span>
                </div>

                <div className="h-52 flex items-end justify-between gap-2 sm:gap-3 pt-4">
                  {metrics.days.map((d) => {
                    const heightPct = Math.max(6, Math.round((d.total / metrics.maxDay) * 100));
                    return (
                      <div
                        key={d.key}
                        title={`${d.title}: $${d.total.toFixed(2)}`}
                        className="flex-1 flex flex-col items-center gap-2 h-full justify-end min-w-0"
                      >
                        <span className="text-[11px] font-semibold text-[#6A329F] tabular-nums">
                          ${d.total.toFixed(0)}
                        </span>
                        <div className="w-full max-w-[44px] bg-[#F3EAFC] rounded-t-xl h-36 flex items-end overflow-hidden">
                          <div
                            style={{ height: `${heightPct}%` }}
                            className="w-full rounded-t-xl bg-gradient-to-t from-[#6A329F] to-[#FF7EB9] transition-all duration-500"
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-[#6C5782] truncate max-w-full">
                          {d.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Payment Channel Split */}
              <div className="lg:col-span-5 rounded-2xl luxury-surface p-6 space-y-5">
                <h3 className="font-display text-lg font-semibold text-[#29173B]">
                  Revenue by Checkout Channel
                </h3>

                <div className="space-y-4">
                  {[
                    { label: "Cash on Delivery (COD)", val: metrics.byMethod.cod, color: "bg-[#6A329F]" },
                    { label: "Bank Transfer", val: metrics.byMethod.bank, color: "bg-[#2E86DE]" },
                    { label: "WhatsApp Concierge", val: metrics.byMethod.whatsapp, color: "bg-[#25D366]" },
                  ].map((ch) => {
                    const pct =
                      metrics.totalRevenue > 0
                        ? Math.round((ch.val / metrics.totalRevenue) * 100)
                        : 0;
                    return (
                      <div key={ch.label} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span>{ch.label}</span>
                          <span className="tabular-nums text-[#6A329F]">
                            ${ch.val.toFixed(2)} ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-[#F3EAFC] overflow-hidden">
                          <div style={{ width: `${pct}%` }} className={`h-full rounded-full ${ch.color}`} />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {products.length === 0 && (
                  <div className="rounded-xl bg-[#FFF6FA] p-4 border border-[#6A329F]/10 space-y-2">
                    <p className="text-xs font-semibold text-[#29173B]">
                      Products table is currently empty
                    </p>
                    <button
                      type="button"
                      onClick={handleSeedDefaultProducts}
                      disabled={seeding}
                      className="clay-btn-pink px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Database className="w-3.5 h-3.5" />
                      {seeding ? "Seeding 24 items..." : "Seed 24 Studio Products into DB"}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Actions: Download Data & Clear All Data */}
            <div className="rounded-2xl luxury-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#6A329F]/10">
              <div>
                <h4 className="font-display text-sm font-semibold text-[#29173B]">
                  Analytics Export &amp; Data Reset
                </h4>
                <p className="text-xs text-[#6C5782] mt-0.5">
                  Download filtered orders, 3D tag logs &amp; subscribers as CSV, or clear all activity records.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleDownloadAllData}
                  className="px-5 py-2.5 rounded-full bg-[#6A329F] hover:bg-[#582885] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer shadow-sm transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download Data
                </button>

                <button
                  type="button"
                  onClick={() => setConfirmClearOpen(true)}
                  disabled={orders.length === 0 && customTags.length === 0 && subscribers.length === 0}
                  className="px-5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer shadow-sm transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear All Data
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ORDERS MANAGEMENT */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[220px] max-w-sm">
                <Search className="w-4 h-4 text-[#6C5782] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search order ref, name, phone..."
                  className="w-full pl-10 pr-4 py-2 rounded-full bg-white border border-[#6A329F]/15 text-xs focus:outline-none focus:border-[#6A329F]"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(["all", "pending", "crafting", "shipped", "delivered", "cancelled"] as const).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setOrderStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize cursor-pointer border ${
                        orderStatusFilter === st
                          ? "bg-[#6A329F] text-white border-[#6A329F]"
                          : "bg-white text-[#6C5782] border-[#6A329F]/15"
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <div className="xl:col-span-7 rounded-2xl luxury-surface overflow-hidden">
                {filteredOrders.length === 0 ? (
                  <div className="p-10 text-center text-sm text-[#6C5782]">
                    No orders match your current filter.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#FFF6FA] border-b border-[#6A329F]/10 text-[#6C5782]">
                        <tr>
                          <th className="py-3 px-4 font-semibold">Ref</th>
                          <th className="py-3 px-4 font-semibold">Customer</th>
                          <th className="py-3 px-4 font-semibold">Method</th>
                          <th className="py-3 px-4 font-semibold">Total</th>
                          <th className="py-3 px-4 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#6A329F]/8">
                        {filteredOrders.map((ord) => (
                          <tr
                            key={ord.id}
                            onClick={() => setSelectedOrder(ord)}
                            className={`cursor-pointer transition-colors ${
                              selectedOrder?.id === ord.id
                                ? "bg-[#F3EAFC]/55"
                                : "hover:bg-[#FFF6FA]"
                            }`}
                          >
                            <td className="py-3 px-4 font-semibold text-[#6A329F]">
                              {ord.order_ref}
                            </td>
                            <td className="py-3 px-4">
                              <p className="font-semibold text-[#29173B]">{ord.customer_name}</p>
                              <p className="text-[11px] text-[#6C5782]">{ord.phone}</p>
                            </td>
                            <td className="py-3 px-4 uppercase font-semibold text-[#6C5782]">
                              {ord.payment_method}
                            </td>
                            <td className="py-3 px-4 font-semibold tabular-nums">
                              ${Number(ord.subtotal).toFixed(2)}
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize ${
                                  STATUS_BADGE[ord.status]
                                }`}
                              >
                                {ord.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Order Inspector */}
              <div className="xl:col-span-5 rounded-2xl luxury-surface p-5">
                {!selectedOrder ? (
                  <p className="text-sm text-[#6C5782] text-center py-10">
                    Select an order to inspect items and update status.
                  </p>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#6A329F]/10">
                      <div>
                        <p className="text-xs font-semibold text-[#FF7EB9]">
                          {selectedOrder.order_ref}
                        </p>
                        <h3 className="font-display text-xl font-semibold text-[#6A329F]">
                          {selectedOrder.customer_name}
                        </h3>
                        <p className="text-xs text-[#6C5782]">
                          {new Date(selectedOrder.created_at).toLocaleString()}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteOrder(selectedOrder.id)}
                        className="p-2 rounded-full text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Delete order"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="text-xs space-y-1 bg-[#FFF6FA] p-3.5 rounded-xl">
                      <p>
                        <strong>Phone:</strong> {selectedOrder.phone}
                      </p>
                      <p>
                        <strong>Address:</strong> {selectedOrder.address}
                      </p>
                      <p>
                        <strong>Gift Wrap:</strong>{" "}
                        {selectedOrder.free_gift_wrap ? "Complimentary Gingham Wrap" : "Standard"}
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#29173B] mb-1.5">
                        Fulfillment Status
                      </label>
                      <select
                        value={selectedOrder.status}
                        onChange={(e) =>
                          handleUpdateOrderStatus(selectedOrder.id, e.target.value as OrderStatus)
                        }
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#6A329F]/20 text-xs font-semibold capitalize"
                      >
                        {["pending", "crafting", "shipped", "delivered", "cancelled"].map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-[#29173B]">Ordered Items</p>
                      {(selectedOrder.items || []).map((it, idx) => (
                        <div
                          key={`${it.product_id}-${idx}`}
                          className="rounded-xl border border-[#6A329F]/10 p-3 text-xs space-y-1"
                        >
                          <div className="flex justify-between font-semibold">
                            <span>
                              {it.name} × {it.quantity}
                            </span>
                            <span className="tabular-nums text-[#6A329F]">
                              ${it.price * it.quantity}
                            </span>
                          </div>
                          {(it.selected_color || it.selected_size) && (
                            <p className="text-[#6C5782]">
                              {[it.selected_color, it.selected_size].filter(Boolean).join(" • ")}
                            </p>
                          )}
                          {it.pet_name_note && (
                            <p className="text-[#FF7EB9] font-semibold">
                              Pet Name Note: &quot;{it.pet_name_note}&quot;
                            </p>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="pt-3 border-t border-[#6A329F]/10 flex justify-between font-display text-lg font-semibold text-[#6A329F] tabular-nums">
                      <span>Order Total</span>
                      <span>${Number(selectedOrder.subtotal).toFixed(2)}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PRODUCTS & IMAGES MANAGER */}
        {activeTab === "products" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 flex-1">
                <div className="relative min-w-[200px] flex-1 max-w-xs">
                  <Search className="w-4 h-4 text-[#6C5782] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search catalog..."
                    className="w-full pl-10 pr-4 py-2 rounded-full bg-white border border-[#6A329F]/15 text-xs focus:outline-none focus:border-[#6A329F]"
                  />
                </div>

                <select
                  value={productCatFilter}
                  onChange={(e) => setProductCatFilter(e.target.value)}
                  className="px-3.5 py-2 rounded-full bg-white border border-[#6A329F]/15 text-xs font-semibold text-[#29173B]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleSeedDefaultProducts}
                  disabled={seeding}
                  className="px-4 py-2 rounded-full bg-white border border-[#6A329F]/20 text-xs font-semibold text-[#6A329F] inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#F3EAFC]"
                >
                  <Database className="w-3.5 h-3.5" />
                  {seeding ? "Seeding..." : "Sync Default 24"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setEditorOpen(true);
                  }}
                  className="clay-btn-pink px-5 py-2 rounded-full font-display text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add Product
                </button>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="rounded-2xl luxury-surface p-10 text-center space-y-3">
                <p className="font-display text-lg font-semibold text-[#6A329F]">
                  No products in database yet
                </p>
                <p className="text-xs text-[#6C5782] max-w-md mx-auto">
                  Click &quot;Sync Default 24&quot; to populate all 12 collections from the starter
                  catalog, or click &quot;Add Product&quot; to upload a brand new item.
                </p>
              </div>
            ) : (
              <>
              <div className="rounded-2xl luxury-surface overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#FFF6FA] border-b border-[#6A329F]/10 text-[#6C5782]">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Product</th>
                        <th className="py-3 px-4 font-semibold">Category</th>
                        <th className="py-3 px-4 font-semibold">Price</th>
                        <th className="py-3 px-4 font-semibold">Visibility</th>
                        <th className="py-3 px-4 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#6A329F]/8">
                      {paginatedProducts.map((p) => (
                        <tr key={p.id} className="hover:bg-[#FFF6FA]">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={p.image}
                                alt={p.name}
                                className="w-11 h-14 rounded-lg object-cover bg-[#FDF4F8] border border-[#6A329F]/10"
                              />
                              <div>
                                <p className="font-semibold text-[#29173B]">{p.name}</p>
                                <p className="text-[11px] text-[#6C5782]">{p.id}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-[#6C5782]">
                            {categoryMap[p.category] || p.category}
                          </td>
                          <td className="py-3 px-4 font-semibold text-[#6A329F] tabular-nums">
                            ${Number(p.price).toFixed(2)}
                          </td>
                          <td className="py-3 px-4">
                            <button
                              type="button"
                              onClick={() => handleToggleProductActive(p)}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                                p.is_active
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {p.is_active ? "Live" : "Hidden"}
                            </button>
                          </td>
                          <td className="py-3 px-4 text-right space-x-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProduct(p);
                                setEditorOpen(true);
                              }}
                              className="p-2 rounded-lg text-[#6A329F] hover:bg-[#F3EAFC] cursor-pointer inline-flex"
                              title="Edit product"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p.id)}
                              className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer inline-flex"
                              title="Delete product"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white border border-[#6A329F]/10 px-4 py-3 text-xs">
                <span className="text-[#6C5782] font-medium tabular-nums">
                  Showing {(safeCurrentPage - 1) * ITEMS_PER_PAGE + 1}–
                  {Math.min(safeCurrentPage * ITEMS_PER_PAGE, filteredProducts.length)} of{" "}
                  {filteredProducts.length} products
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safeCurrentPage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1.5 rounded-full font-semibold border border-[#6A329F]/15 bg-[#FFF6FA] text-[#6A329F] hover:bg-[#F3EAFC] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  >
                    Previous
                  </button>

                  {Array.from({ length: totalProductPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`w-8 h-8 rounded-full font-semibold border text-xs cursor-pointer transition-colors tabular-nums ${
                        safeCurrentPage === page
                          ? "bg-[#6A329F] text-white border-[#6A329F] shadow-sm"
                          : "bg-white text-[#6C5782] border-[#6A329F]/15 hover:bg-[#FFF6FA] hover:text-[#6A329F]"
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={safeCurrentPage === totalProductPages}
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalProductPages, p + 1))
                    }
                    className="px-3 py-1.5 rounded-full font-semibold border border-[#6A329F]/15 bg-[#FFF6FA] text-[#6A329F] hover:bg-[#F3EAFC] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>
              </>
            )}
          </div>
        )}

        {/* TAB 4: CUSTOM 3D PET TAG LOGS */}
        {activeTab === "tags" && (
          <div className="rounded-2xl luxury-surface overflow-hidden">
            {customTags.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#6C5782]">
                No custom 3D tag configurations saved yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FFF6FA] border-b border-[#6A329F]/10 text-[#6C5782]">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Pet Name</th>
                      <th className="py-3 px-4 font-semibold">Species</th>
                      <th className="py-3 px-4 font-semibold">Shape</th>
                      <th className="py-3 px-4 font-semibold">Color</th>
                      <th className="py-3 px-4 font-semibold">Rim Finish</th>
                      <th className="py-3 px-4 font-semibold">Created</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#6A329F]/8">
                    {customTags.map((t) => (
                      <tr key={t.id} className="hover:bg-[#FFF6FA]">
                        <td className="py-3 px-4 font-display font-semibold text-[#6A329F]">
                          {t.pet_name}
                        </td>
                        <td className="py-3 px-4 capitalize">{t.species}</td>
                        <td className="py-3 px-4 capitalize">{t.shape}</td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-black/10"
                              style={{ backgroundColor: t.color_hex }}
                            />
                            {t.color_name}
                          </span>
                        </td>
                        <td className="py-3 px-4 capitalize">{t.rim_finish}</td>
                        <td className="py-3 px-4 text-[#6C5782]">
                          {new Date(t.created_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: NEWSLETTER SUBSCRIBERS */}
        {activeTab === "subscribers" && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleExportSubscribers}
                disabled={subscribers.length === 0}
                className="clay-btn-lavender px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV ({subscribers.length})
              </button>
            </div>

            <div className="rounded-2xl luxury-surface overflow-hidden">
              {subscribers.length === 0 ? (
                <div className="p-10 text-center text-sm text-[#6C5782]">
                  No newsletter subscribers yet.
                </div>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FFF6FA] border-b border-[#6A329F]/10 text-[#6C5782]">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Email</th>
                      <th className="py-3 px-4 font-semibold">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#6A329F]/8">
                    {subscribers.map((s) => (
                      <tr key={s.id} className="hover:bg-[#FFF6FA]">
                        <td className="py-3 px-4 font-semibold text-[#29173B]">{s.email}</td>
                        <td className="py-3 px-4 text-[#6C5782]">
                          {new Date(s.created_at).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </main>

      <ProductEditorModal
        open={editorOpen}
        initialProduct={editingProduct}
        onClose={() => setEditorOpen(false)}
        onSaved={loadAllData}
      />

      {confirmClearOpen && (
        <div
          onClick={() => !clearingData && setConfirmClearOpen(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-rose-200 space-y-4"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-[#29173B]">
                  Clear All Store Activity Data?
                </h3>
                <p className="text-xs text-[#6C5782] mt-1 leading-relaxed">
                  This will permanently delete{" "}
                  <strong className="text-[#29173B]">{orders.length} orders</strong>,{" "}
                  <strong className="text-[#29173B]">{customTags.length} 3D tag logs</strong>, and{" "}
                  <strong className="text-[#29173B]">{subscribers.length} subscribers</strong> from
                  Supabase. Your{" "}
                  <strong className="text-[#6A329F]">{products.length} catalog products</strong>{" "}
                  will remain untouched.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={clearingData}
                onClick={() => setConfirmClearOpen(false)}
                className="px-4 py-2 rounded-full bg-[#FFF6FA] border border-[#6A329F]/15 text-xs font-semibold text-[#6A329F] hover:bg-[#F3EAFC] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={clearingData}
                onClick={handleClearAllData}
                className="px-5 py-2 rounded-full bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {clearingData ? "Clearing..." : "Yes, Clear All Data"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
