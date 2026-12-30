"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCheck,
  Mail,
  MailOpen,
  MessageSquare,
  Save,
  Search,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import {
  deleteAdminMessage,
  fetchAdminMessages,
  markAllMessagesRead,
  updateAdminMessage,
} from "@/lib/api";
import type { ContactMessage } from "@/lib/types";

function MessageRow({
  msg,
  onChanged,
}: {
  msg: ContactMessage;
  onChanged: () => void;
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [note, setNote] = useState(msg.adminNote || "");
  const [showNote, setShowNote] = useState(Boolean(msg.adminNote));

  const update = useMutation({
    mutationFn: (payload: { isRead?: boolean; adminNote?: string }) =>
      updateAdminMessage(msg.id, payload),
    onSuccess: () => {
      onChanged();
      toast.success("Message updated");
    },
    onError: () => toast.error("Could not update message"),
  });

  const remove = useMutation({
    mutationFn: () => deleteAdminMessage(msg.id),
    onSuccess: () => {
      onChanged();
      toast.success("Message deleted");
    },
    onError: () => toast.error("Could not delete message"),
  });

  return (
    <Card className={!msg.isRead ? "border-primary/50 shadow-sm" : undefined}>
      <CardContent className="space-y-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="font-bold">{msg.name}</h4>
              {!msg.isRead && <Badge>New</Badge>}
            </div>
            <a
              href={`mailto:${msg.email}`}
              className="break-all text-sm font-medium text-primary hover:underline"
            >
              {msg.email}
            </a>
          </div>
          <time
            className="text-xs text-muted-foreground"
            dateTime={msg.createdAt}
          >
            {new Date(msg.createdAt).toLocaleString()}
          </time>
        </div>

        <p className="whitespace-pre-wrap break-words rounded-xl bg-muted/50 p-4 text-sm leading-relaxed">
          {msg.message}
        </p>

        {showNote && (
          <div className="space-y-2 rounded-xl border border-border bg-background/70 p-3.5">
            <p className="text-xs font-semibold text-muted-foreground">
              Private Owner Note
            </p>
            <Textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Write a follow-up note (only visible to you)..."
              className="min-h-[68px]"
            />
            <Button
              size="sm"
              disabled={update.isPending || note === (msg.adminNote || "")}
              onClick={() => update.mutate({ adminNote: note })}
            >
              <Save className="h-3.5 w-3.5" />
              Save Note
            </Button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <Button asChild size="sm" variant="default">
            <a
              href={`mailto:${msg.email}?subject=${encodeURIComponent("Re: Your portfolio inquiry")}`}
            >
              <Mail className="h-3.5 w-3.5" />
              Reply
            </a>
          </Button>

          <Button
            size="sm"
            variant="outline"
            disabled={update.isPending}
            onClick={() => update.mutate({ isRead: !msg.isRead })}
          >
            <MailOpen className="h-3.5 w-3.5" />
            {msg.isRead ? "Mark as unread" : "Mark as read"}
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowNote((v) => !v)}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            {showNote ? "Hide note" : msg.adminNote ? "View note" : "Add note"}
          </Button>

          <div className="ml-auto flex items-center gap-2">
            {confirmDelete ? (
              <>
                <Button
                  size="sm"
                  variant="destructive"
                  disabled={remove.isPending}
                  onClick={() => remove.mutate()}
                >
                  Yes, delete
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setConfirmDelete(false)}
                >
                  Keep
                </Button>
              </>
            ) : (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setConfirmDelete(true)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function MessagesSection() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
  const [search, setSearch] = useState("");

  const messagesQuery = useQuery({
    queryKey: ["admin-messages", filter, search],
    queryFn: () => fetchAdminMessages(filter, search),
  });

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin-messages"] });
    void queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
  };

  const markAll = useMutation({
    mutationFn: markAllMessagesRead,
    onSuccess: () => {
      invalidate();
      toast.success("All messages marked as read");
    },
    onError: () => toast.error("Could not update messages"),
  });

  const rows = messagesQuery.data ?? [];
  const unreadCount = rows.filter((m) => !m.isRead).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 rounded-xl border border-border bg-card p-1">
          {(["all", "unread", "read"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                filter === tab
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex flex-1 flex-wrap items-center justify-end gap-2 sm:max-w-md">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search messages..."
              className="pl-9"
            />
          </div>
          {unreadCount > 0 && (
            <Button
              size="sm"
              variant="outline"
              disabled={markAll.isPending}
              onClick={() => markAll.mutate()}
            >
              <CheckCheck className="h-4 w-4" />
              Mark all read
            </Button>
          )}
        </div>
      </div>

      {messagesQuery.isPending ? (
        <p className="text-sm text-muted-foreground">Loading messages...</p>
      ) : rows.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center text-sm text-muted-foreground">
            {filter === "all" && !search
              ? "No messages yet. When someone uses “Send a Message” on your portfolio, it appears right here."
              : "No messages match your current filter."}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {rows.map((msg) => (
            <MessageRow key={msg.id} msg={msg} onChanged={invalidate} />
          ))}
        </div>
      )}
    </div>
  );
}
