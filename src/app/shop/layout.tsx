import { StoreFooter, StoreHeader } from "@/components/shop/store-shell";

export default function ShopLayout({ children }: LayoutProps<"/shop">) {
  return (
    <>
      <StoreHeader />
      <main className="flex flex-1 flex-col">{children}</main>
      <StoreFooter />
    </>
  );
}
