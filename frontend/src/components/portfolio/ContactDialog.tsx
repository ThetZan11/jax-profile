"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Send } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { submitContactMessage } from "@/lib/api";

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Please enter your name")
    .max(100, "Name is too long"),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email")
    .max(191, "Email is too long"),
  message: z
    .string()
    .trim()
    .min(1, "Please write a message")
    .max(2000, "Message is too long (2000 characters max)"),
  trap: z.string().max(200),
});

type ContactInput = z.infer<typeof contactSchema>;

export function ContactDialog({
  open,
  onOpenChange,
  ownerName,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ownerName: string;
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", message: "", trap: "" },
  });

  const mutation = useMutation({
    mutationFn: (values: ContactInput) => submitContactMessage(values),
    onSuccess: () => {
      toast.success("Message sent successfully. Thank you for reaching out!");
      reset();
      onOpenChange(false);
    },
    onError: (err) => {
      toast.error(
        err instanceof Error
          ? err.message
          : "Your message could not be sent. Please try again.",
      );
    },
  });

  const sending = mutation.isPending;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!sending) onOpenChange(next);
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto p-6 font-site sm:max-w-md sm:rounded-3xl sm:p-8">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">
            Send {ownerName || "Me"} a Message
          </DialogTitle>
          <DialogDescription className="leading-relaxed">
            Tell me about your idea, collaboration, or project. Your message
            goes straight to the portfolio inbox.
          </DialogDescription>
        </DialogHeader>

        <form
          noValidate
          className="mt-2 space-y-4"
          onSubmit={handleSubmit(
            (values) => mutation.mutate(values),
            () => toast.error("Please check the highlighted fields."),
          )}
        >
          <div className="space-y-2">
            <Label htmlFor="contact-name">Your Name</Label>
            <Input
              id="contact-name"
              autoComplete="name"
              placeholder="Enter your name"
              className="h-11"
              aria-invalid={!!errors.name}
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs font-medium text-destructive">
                {errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact-email">Your Email</Label>
            <Input
              id="contact-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="h-11"
              aria-invalid={!!errors.email}
              {...register("email")}
            />
            {errors.email && (
              <p className="text-xs font-medium text-destructive">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="contact-message">Your Message</Label>
            <Textarea
              id="contact-message"
              placeholder="Tell me what you would like to create..."
              className="min-h-[135px] resize-y"
              aria-invalid={!!errors.message}
              {...register("message")}
            />
            {errors.message && (
              <p className="text-xs font-medium text-destructive">
                {errors.message.message}
              </p>
            )}
          </div>

          <div className="hidden" aria-hidden="true">
            <Label htmlFor="contact-trap">Leave this field empty</Label>
            <Input
              id="contact-trap"
              tabIndex={-1}
              autoComplete="off"
              {...register("trap")}
            />
          </div>

          <Button
            type="submit"
            disabled={sending}
            className="h-12 w-full rounded-full text-base font-semibold"
          >
            <Send className="h-4 w-4" />
            {sending ? "Sending..." : "Send Message"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
