import { redirect } from "next/navigation";

/** Short path → Buy BTC desk login. */
export default function BuyRedirectPage() {
  redirect("/buy-btc");
}
