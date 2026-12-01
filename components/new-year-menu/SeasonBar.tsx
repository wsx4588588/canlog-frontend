"use client";

import { useState } from "react";
import { CalendarRange, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { startNewSeason } from "@/lib/api";
import type { Season } from "@/lib/types";

interface SeasonBarProps {
  currentSeason: Season | null;
  /** 開始新檔期成功後呼叫，讓頁面重新載入料理與已訂量 */
  onSeasonStarted: (season: Season) => void;
}

/** 下半年預設建議明年春節，上半年建議今年春節 */
function suggestSeasonName(): string {
  const now = new Date();
  const year = now.getMonth() >= 6 ? now.getFullYear() + 1 : now.getFullYear();
  return `${year} 春節`;
}

export function SeasonBar({ currentSeason, onSeasonStarted }: SeasonBarProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [name, setName] = useState("");
  const [resetStock, setResetStock] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const openDialog = () => {
    setName(suggestSeasonName());
    setResetStock(true);
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      alert("請輸入檔期名稱");
      return;
    }
    try {
      setSubmitting(true);
      const season = await startNewSeason({ name: trimmed, resetStock });
      setDialogOpen(false);
      onSeasonStarted(season);
    } catch (error) {
      alert(error instanceof Error ? error.message : "開始新檔期失敗");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Card>
        <CardContent className="p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <CalendarRange className="h-5 w-5 text-primary shrink-0" />
            <span className="text-sm text-muted-foreground whitespace-nowrap">目前檔期</span>
            <span className="font-semibold truncate">
              {currentSeason ? currentSeason.name : "尚未建立"}
            </span>
          </div>
          <Button variant="outline" size="sm" onClick={openDialog} className="shrink-0">
            <Plus className="h-4 w-4 mr-1.5" />
            開始新檔期
          </Button>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>開始新檔期</DialogTitle>
            <DialogDescription>
              之後的新訂單都會歸到新檔期，已訂量與待備貨清單只計算新檔期的訂單。
              {currentSeason && `「${currentSeason.name}」的訂單會保留，可在訂單管理切換檔期查看。`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">檔期名稱</label>
              <Input
                placeholder="例：2027 春節"
                value={name}
                maxLength={100}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <label className="flex items-start gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4"
                checked={resetStock}
                onChange={(e) => setResetStock(e.target.checked)}
              />
              <span>
                將所有料理的「已備」歸零
                <span className="block text-xs text-muted-foreground">
                  已備貨量不分檔期，沿用舊檔期的數字會讓待備貨清單算錯，通常應勾選。
                </span>
              </span>
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={submitting}>
              取消
            </Button>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              開始新檔期
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
