"use client";

import { useMemo, useState } from "react";
import { Check, ClipboardCopy, PackageCheck, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Dish } from "@/lib/types";

interface RestockItem {
  dish: Dish;
  shortage: number;
}

interface RestockListProps {
  dishes: Dish[];
}

/**
 * 待備貨清單：依「已訂量 − 已備貨量」列出還缺貨的料理
 * 已下架的料理若仍有訂單缺口也會列出（訂單仍需出貨）
 */
export function RestockList({ dishes }: RestockListProps) {
  const [copied, setCopied] = useState(false);

  const items = useMemo<RestockItem[]>(
    () =>
      dishes
        .map((dish) => ({ dish, shortage: dish.orderedQuantity - dish.stock }))
        .filter((item) => item.shortage > 0)
        .sort((a, b) => b.shortage - a.shortage),
    [dishes],
  );

  const totalShortage = items.reduce((sum, item) => sum + item.shortage, 0);
  const hasOrders = dishes.some((dish) => dish.orderedQuantity > 0);

  const handleCopy = async () => {
    const today = new Date().toLocaleDateString("zh-TW");
    const text = [
      `年菜待備貨清單（${today}）`,
      ...items.map((item) => `${item.dish.name} × ${item.shortage}`),
      `共 ${items.length} 項，合計 ${totalShortage} 份`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("複製失敗，請手動選取文字複製");
    }
  };

  // 還沒有任何訂單時不顯示
  if (!hasOrders) return null;

  if (items.length === 0) {
    return (
      <Card className="border-green-600/30 bg-green-50 dark:bg-green-950/20">
        <CardContent className="p-4 flex items-center gap-2 text-green-700 dark:text-green-400">
          <PackageCheck className="h-5 w-5 shrink-0" />
          <span className="font-medium">所有已訂料理都已備齊</span>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-destructive/30">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-destructive" />
            <h2 className="font-semibold">待備貨清單</h2>
            <Badge variant="destructive">{items.length} 項</Badge>
          </div>
          <Button variant="outline" size="sm" onClick={handleCopy}>
            {copied ? (
              <>
                <Check className="h-4 w-4 mr-1.5" />
                已複製
              </>
            ) : (
              <>
                <ClipboardCopy className="h-4 w-4 mr-1.5" />
                複製清單
              </>
            )}
          </Button>
        </div>

        <ul className="divide-y rounded-lg border">
          {items.map(({ dish, shortage }) => (
            <li key={dish.id} className="flex items-center justify-between gap-3 px-3 py-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate font-medium">{dish.name}</span>
                  {!dish.isActive && (
                    <Badge variant="secondary" className="text-xs">已下架</Badge>
                  )}
                </div>
                <div className="text-xs text-muted-foreground tabular-nums">
                  已訂 {dish.orderedQuantity}・已備 {dish.stock}
                </div>
              </div>
              <span className="shrink-0 text-lg font-bold text-destructive tabular-nums">
                × {shortage}
              </span>
            </li>
          ))}
        </ul>

        <div className="flex justify-end text-sm text-muted-foreground">
          合計還需備貨
          <span className="ml-1 font-bold text-foreground tabular-nums">{totalShortage}</span>
          &nbsp;份
        </div>
      </CardContent>
    </Card>
  );
}
