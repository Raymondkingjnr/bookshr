import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useWithdrawBook } from "@/features/books/hooks";

type OwnerActionsProps = {
  bookId: string;
  /** Why the owner can't withdraw right now; hides the button. */
  blocked?: string;
  /** Context shown beside the button when withdrawing is allowed. */
  note?: string;
};

export function OwnerActions({ bookId, blocked, note = "This is your listing." }: OwnerActionsProps) {
  const withdraw = useWithdrawBook(bookId);
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="mt-5 flex flex-wrap items-center gap-3 border-t-(length:--border-width-default) border-gray-100 pt-5">
      <p className="mr-auto text-sm text-gray-500">{blocked ?? note}</p>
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
