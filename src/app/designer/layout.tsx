import { StoreFooter, StoreHeader } from "@/components/shop/store-shell";

export default function DesignerLayout({ children }: LayoutProps<"/designer">) {
  return (
    <>
      <StoreHeader />
      <main className="flex flex-1 flex-col">{children}</main>
      <StoreFooter />
    </>
  );
}
