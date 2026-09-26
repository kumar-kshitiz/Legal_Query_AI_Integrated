import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MoreVertical, Paperclip, Search, Send, User, MessageSquare } from "lucide-react";
import { getSocket } from "../../lib/socket";
import api from "@/config/api";
import { useSearchParams } from "react-router-dom";
import { updateQuery } from "@/lib/query.api";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

const socket = getSocket();

interface Query {
  _id: string;
  subject: string;
  question: string;
  fullName: string;
  age: string;
  gender: string;
  city: string;
  state: string;
  issueCategory: string;
  status: string;
  userId: {
    _id: string;
    fullName: string;
    email: string;
  };
}

interface ChatMessage {
  _id: string;
  queryId: string;
  senderId: string;
  senderRole: "Client" | "Admin";
  message: string;
  createdAt: string;
  status: "sent" | "delivered" | "read";
}

const normalizeMessage = (m: any): ChatMessage => ({
  ...m,
  _id: String(m._id),
  queryId: String(m.queryId),
  senderId: String(m.senderId),
});

const SupportQueries = () => {
  const [queries, setQueries] = useState<Query[]>([]);
  const [activeQuery, setActiveQuery] = useState<Query | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messageInput, setMessageInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [searchParams] = useSearchParams();
  const queryIdFromURL = searchParams.get("queryId");

  // Auto-scroll to bottom when messages change
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    socket.connect();
    socket.emit("connect_user");

    socket.on("receive_message", (raw: any) => {
      const msg = normalizeMessage(raw);
      if (msg.queryId !== activeQuery?._id) return;

      setMessages((prev) =>
        prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]
      );
    });

    socket.on("chat_history", ({ chats }) => {
      setMessages(chats.map(normalizeMessage));
    });

    return () => {
      socket.off("receive_message");
      socket.off("chat_history");
      socket.disconnect();
    };
  }, [activeQuery?._id]);

  useEffect(() => {
    const loadQueries = async () => {
      const res = await api.get("/queries");
      setQueries(res.data);
    };
    loadQueries();
  }, []);

  useEffect(() => {
    if (!queries.length) return;

    if (queryIdFromURL) {
      const matched = queries.find((q) => q._id === queryIdFromURL);
      if (matched) {
        setActiveQuery(matched);
        return;
      }
    }

    if (!activeQuery) {
      setActiveQuery(queries[0]);
    }
  }, [queries, queryIdFromURL]);

  useEffect(() => {
    if (!activeQuery) return;
    socket.emit("fetch_history", { queryId: activeQuery._id });
  }, [activeQuery]);

  const sendMessage = async () => {
    if (!messageInput.trim() || !activeQuery) return;

    const alreadyAnswered = messages.some(
      (m) => m.senderRole === "Admin"
    );

    const tempMessage: ChatMessage = {
      _id: `temp-${Date.now()}`,
      queryId: activeQuery._id,
      senderId: "admin",
      senderRole: "Admin",
      message: messageInput,
      createdAt: new Date().toISOString(),
      status: "sent",
    };

    setMessages((prev) => [...prev, tempMessage]);

    socket.emit("send_message", {
      queryId: activeQuery._id,
      receiverId: activeQuery.userId._id,
      message: messageInput,
    });

    if (
      !alreadyAnswered &&
      activeQuery.status !== "answered" &&
      activeQuery.status !== "closed"
    ) {
      try {
        await updateQuery(activeQuery._id, { status: "answered" });

        setQueries((prev) =>
          prev.map((q) =>
            q._id === activeQuery._id
              ? { ...q, status: "answered" }
              : q
          )
        );

        setActiveQuery((prev) =>
          prev ? { ...prev, status: "answered" } : prev
        );
      } catch (err) {
        console.error(err);
      }
    }

    setMessageInput("");
  };

  const closeQuery = async () => {
    if (!activeQuery || activeQuery.status === "closed") return;

    try {
      await updateQuery(activeQuery._id, { status: "closed" });

      setQueries((prev) =>
        prev.map((q) =>
          q._id === activeQuery._id ? { ...q, status: "closed" } : q
        )
      );

      setActiveQuery((prev) =>
        prev ? { ...prev, status: "closed" } : prev
      );
    } catch (err) {
      console.error(err);
    }
  };


  return (
    <div className="h-full flex flex-col gap-4 max-w-7xl mx-auto w-full p-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Support Queries</h1>
        <p className="text-sm text-muted-foreground">
          Manage and respond to legal inquiries in real-time.
        </p>
      </div>

      {/* FIXED HEIGHT CONTAINER */}
      <Card className="flex h-[calc(100vh-180px)] min-h-[500px] overflow-hidden shadow-sm">
        {/* SIDEBAR */}
        <div className="w-80 border-r flex flex-col bg-slate-50/50">
          <div className="p-4 border-b bg-white">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search queries..." className="pl-9 h-9" />
            </div>
          </div>

          <ScrollArea className="flex-1">
            <div className="flex flex-col">
              {queries.map((q) => (
                <div
                  key={q._id}
                  onClick={() => setActiveQuery(q)}
                  className={`p-4 cursor-pointer border-b transition-colors hover:bg-muted/50 ${
                    activeQuery?._id === q._id ? "bg-white shadow-sm z-10" : ""
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <h4 className={`font-semibold text-sm truncate pr-2 ${activeQuery?._id === q._id ? "text-primary" : ""}`}>
                      {q.subject}
                    </h4>
                    {q.status === 'closed' && <Badge variant="secondary" className="text-[10px] h-4">Closed</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {q.fullName} • {q.city}
                  </p>
                  <p className="text-[10px] mt-1 text-muted-foreground uppercase tracking-wider font-medium">
                    {q.issueCategory}
                  </p>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* CHAT AREA */}
        {activeQuery ? (
          <div className="flex-1 flex flex-col bg-white">
            {/* CHAT HEADER */}
            <div className="p-4 border-b flex items-center justify-between bg-white">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm leading-none">{activeQuery.fullName}</h3>
                  <p className="text-xs text-muted-foreground mt-1 truncate max-w-[400px]">
                    {activeQuery.subject}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={activeQuery.status === 'closed' ? "outline" : "default"} className="capitalize">
                  {activeQuery.status}
                </Badge>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      disabled={activeQuery.status === "closed"}
                      onClick={closeQuery}
                      className="text-destructive"
                    >
                      Close query
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {/* MESSAGES */}
            <ScrollArea className="flex-1 p-6 bg-slate-50/30">
              <div className="space-y-4">
                {/* Original Question Context */}
                <div className="flex justify-center mb-6">
                  <div className="bg-amber-50 border border-amber-100 p-4 rounded-lg text-xs max-w-[80%] text-amber-900">
                    <p className="font-bold mb-1">Original Inquiry:</p>
                    {activeQuery.question}
                  </div>
                </div>

                {messages.map((m) => (
                  <div
                    key={m._id}
                    className={`flex ${
                      m.senderRole === "Admin" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm shadow-sm ${
                        m.senderRole === "Admin"
                          ? "bg-primary text-primary-foreground rounded-tr-none"
                          : "bg-white border text-slate-900 rounded-tl-none"
                      }`}
                    >
                      {m.message}
                      <div className={`text-[10px] mt-1 opacity-70 ${m.senderRole === "Admin" ? "text-right" : "text-left"}`}>
                        {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            </ScrollArea>

            {/* INPUT AREA */}
            <div className="p-4 border-t bg-white">
              {activeQuery.status === "closed" ? (
                <div className="bg-muted/50 py-3 px-4 rounded-md text-center text-sm text-muted-foreground border flex items-center justify-center gap-2">
                   <MessageSquare className="h-4 w-4" />
                   This conversation is closed.
                </div>
              ) : (
                <div className="flex gap-2 items-center">
                  <Button variant="ghost" size="icon" className="shrink-0 text-muted-foreground">
                    <Paperclip className="h-5 w-5" />
                  </Button>
                  <Input
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                    placeholder="Write a response..."
                    className="flex-1 border-none bg-slate-100 focus-visible:ring-1 focus-visible:ring-primary shadow-none"
                  />
                  <Button onClick={sendMessage} size="icon" className="shrink-0 rounded-full">
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground bg-slate-50/30">
            <MessageSquare className="h-12 w-12 mb-4 opacity-20" />
            <p>Select a query from the list to view conversation</p>
          </div>
        )}
      </Card>
    </div>
  );
};

export default SupportQueries;