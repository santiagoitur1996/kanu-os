import { StoreFooter, StoreHeader } from "@/components/shop/store-shell";

export default function AccountLayout({ children }: LayoutProps<"/account">) {
  return (
    <>
      <StoreHeader />
      <main className="flex flex-1 flex-col">{children}</main>
      <StoreFooter />
    </>
  );
}
