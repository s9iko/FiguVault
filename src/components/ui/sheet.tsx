"use client";

import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { IconButton } from "./button";

/** A bottom sheet on phones and a centered dialog on larger screens. */
export function Sheet({
  trigger, title, description, children,
}: {
  trigger: React.ReactNode;
  title: string;
  description?: string;
  children: (close: () => void) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="animate-fade data-[state=closed]:animate-fade-out fixed inset-0 z-40 bg-black/70" />
        <Dialog.Content
          {...(description ? {} : { "aria-describedby": undefined })}
          className="front-card animate-rise data-[state=closed]:animate-sink data-[state=closed]:pointer-events-none fixed inset-x-0 bottom-0 z-50 max-h-[90dvh] overflow-y-auto rounded-t-box p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:inset-0 sm:m-auto sm:h-fit sm:w-full sm:max-w-md sm:rounded-box sm:p-8"
        >
          <div className="mb-6 flex items-start justify-between gap-4">
            <div className="min-w-0">
              <Dialog.Title className="headline text-3xl">{title}</Dialog.Title>
              {description && <Dialog.Description className="mt-3 text-soft">{description}</Dialog.Description>}
            </div>
            <Dialog.Close asChild>
              <IconButton label="Close" className="-mt-1 -mr-1"><X size={20} strokeWidth={1.75} /></IconButton>
            </Dialog.Close>
          </div>
          {children(() => setOpen(false))}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
