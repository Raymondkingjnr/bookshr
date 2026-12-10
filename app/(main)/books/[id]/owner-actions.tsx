import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useWithdrawBook } from "@/features/books/hooks";

export function OwnerActions({ bookId, blocked }: { bookId: string; blocked?: string }) {
  const withdraw = useWithdrawBook(bookId);
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="mt-5 flex flex-wrap items-center gap-3 border-t-(length:--border-width-default) border-gray-100 pt-5">
      <p className="mr-auto text-sm text-gray-500">{blocked ?? "This is your listing."}</p>
      {blocked ? null : confirming ? (
        <>
          <Button variant="outline" onClick={() => setConfirming(false)}>
            Keep listing
          </Button>
          <Button variant="danger" loading={withdraw.isPending} onClick={() => withdraw.mutate()}>
            Confirm withdraw
          </Button>
        </>
      ) : (
        <Button variant="outline" onClick={() => setConfirming(true)}>
          Withdraw listing
        </Button>
      )}
    </div>
  );
}
