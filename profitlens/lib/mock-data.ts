// Mock data simulating real Etsy shop data
// Replace with real API calls once Etsy approves the app

export interface Listing {
  id: number;
  title: string;
  price: number;
  quantity: number;
  imageUrl: string;
  sales: number;
  etsyFees: number;
  materialCost: number;
  laborCost: number;
  packagingCost: number;
  otherCost: number;
}

export interface Order {
  id: number;
  date: string;
  items: { listingId: number; title: string; quantity: number; price: number }[];
  revenue: number;
  etsyFees: number;
  status: string;
}

export interface MonthlyData {
  month: string;
  revenue: number;
  costs: number;
  profit: number;
  orders: number;
}

export const mockListings: Listing[] = [
  {
    id: 1001,
    title: "Handmade Ceramic Mug - Speckled Blue",
    price: 28.00,
    quantity: 45,
    imageUrl: "",
    sales: 127,
    etsyFees: 4.34,
    materialCost: 5.50,
    laborCost: 8.00,
    packagingCost: 2.50,
    otherCost: 0,
  },
  {
    id: 1002,
    title: "Personalized Dog Collar - Leather",
    price: 35.00,
    quantity: 30,
    imageUrl: "",
    sales: 89,
    etsyFees: 5.43,
    materialCost: 12.00,
    laborCost: 6.00,
    packagingCost: 3.00,
    otherCost: 0,
  },
  {
    id: 1003,
    title: "Macramé Plant Hanger - Natural Cotton",
    price: 22.00,
    quantity: 60,
    imageUrl: "",
    sales: 203,
    etsyFees: 3.41,
    materialCost: 3.00,
    laborCost: 10.00,
    packagingCost: 2.00,
    otherCost: 0,
  },
  {
    id: 1004,
    title: "Watercolor Pet Portrait - Digital",
    price: 45.00,
    quantity: 999,
    imageUrl: "",
    sales: 64,
    etsyFees: 6.98,
    materialCost: 0,
    laborCost: 25.00,
    packagingCost: 0,
    otherCost: 2.00,
  },
  {
    id: 1005,
    title: "Soy Candle Set - Lavender & Vanilla",
    price: 18.00,
    quantity: 80,
    imageUrl: "",
    sales: 312,
    etsyFees: 2.79,
    materialCost: 4.00,
    laborCost: 3.00,
    packagingCost: 3.50,
    otherCost: 0,
  },
  {
    id: 1006,
    title: "Knitted Baby Blanket - Merino Wool",
    price: 65.00,
    quantity: 12,
    imageUrl: "",
    sales: 41,
    etsyFees: 10.08,
    materialCost: 22.00,
    laborCost: 20.00,
    packagingCost: 4.00,
    otherCost: 0,
  },
  {
    id: 1007,
    title: "Resin Earrings - Pressed Flowers",
    price: 16.00,
    quantity: 150,
    imageUrl: "",
    sales: 445,
    etsyFees: 2.48,
    materialCost: 2.00,
    laborCost: 4.00,
    packagingCost: 1.50,
    otherCost: 0,
  },
  {
    id: 1008,
    title: "Custom Family Tree Print - Digital",
    price: 30.00,
    quantity: 999,
    imageUrl: "",
    sales: 156,
    etsyFees: 4.65,
    materialCost: 0,
    laborCost: 15.00,
    packagingCost: 0,
    otherCost: 1.00,
  },
];

export const mockOrders: Order[] = [
  { id: 5001, date: "2026-06-12", items: [{ listingId: 1001, title: "Handmade Ceramic Mug", quantity: 2, price: 28.00 }], revenue: 56.00, etsyFees: 8.68, status: "completed" },
  { id: 5002, date: "2026-06-11", items: [{ listingId: 1007, title: "Resin Earrings", quantity: 3, price: 16.00 }], revenue: 48.00, etsyFees: 7.44, status: "completed" },
  { id: 5003, date: "2026-06-11", items: [{ listingId: 1004, title: "Watercolor Pet Portrait", quantity: 1, price: 45.00 }], revenue: 45.00, etsyFees: 6.98, status: "in_progress" },
  { id: 5004, date: "2026-06-10", items: [{ listingId: 1005, title: "Soy Candle Set", quantity: 4, price: 18.00 }], revenue: 72.00, etsyFees: 11.16, status: "completed" },
  { id: 5005, date: "2026-06-09", items: [{ listingId: 1002, title: "Personalized Dog Collar", quantity: 1, price: 35.00 }], revenue: 35.00, etsyFees: 5.43, status: "completed" },
  { id: 5006, date: "2026-06-08", items: [{ listingId: 1003, title: "Macramé Plant Hanger", quantity: 2, price: 22.00 }], revenue: 44.00, etsyFees: 6.82, status: "completed" },
  { id: 5007, date: "2026-06-07", items: [{ listingId: 1006, title: "Knitted Baby Blanket", quantity: 1, price: 65.00 }], revenue: 65.00, etsyFees: 10.08, status: "completed" },
  { id: 5008, date: "2026-06-06", items: [{ listingId: 1008, title: "Custom Family Tree Print", quantity: 2, price: 30.00 }], revenue: 60.00, etsyFees: 9.30, status: "completed" },
];

export const mockMonthlyData: MonthlyData[] = [
  { month: "Jan", revenue: 2840, costs: 1950, profit: 890, orders: 68 },
  { month: "Feb", revenue: 3120, costs: 2100, profit: 1020, orders: 75 },
  { month: "Mar", revenue: 3680, costs: 2380, profit: 1300, orders: 92 },
  { month: "Apr", revenue: 4100, costs: 2650, profit: 1450, orders: 104 },
  { month: "May", revenue: 4520, costs: 2890, profit: 1630, orders: 118 },
  { month: "Jun", revenue: 2100, costs: 1340, profit: 760, orders: 52 },
];

// Helper functions
export function getListingProfit(listing: Listing): number {
  const totalCost = listing.materialCost + listing.laborCost + listing.packagingCost + listing.otherCost + listing.etsyFees;
  return listing.price - totalCost;
}

export function getListingMargin(listing: Listing): number {
  const profit = getListingProfit(listing);
  return listing.price > 0 ? (profit / listing.price) * 100 : 0;
}

export function getDashboardStats() {
  const currentMonth = mockMonthlyData[mockMonthlyData.length - 1];
  const prevMonth = mockMonthlyData[mockMonthlyData.length - 2];

  const totalRevenue = mockMonthlyData.reduce((sum, m) => sum + m.revenue, 0);
  const totalProfit = mockMonthlyData.reduce((sum, m) => sum + m.profit, 0);
  const totalOrders = mockMonthlyData.reduce((sum, m) => sum + m.orders, 0);

  const sortedByProfit = [...mockListings].sort((a, b) => getListingProfit(b) - getListingProfit(a));

  return {
    currentMonth,
    prevMonth,
    totalRevenue,
    totalProfit,
    totalOrders,
    overallMargin: totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0,
    topListings: sortedByProfit.slice(0, 3),
    worstListings: sortedByProfit.slice(-3).reverse(),
    monthlyData: mockMonthlyData,
  };
}
